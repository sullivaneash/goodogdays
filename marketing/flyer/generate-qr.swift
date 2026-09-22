import Foundation
import CoreImage
import ImageIO
import Vision
let out = CommandLine.arguments[1]
let urls = ["flyer": "https://www.goodogdays.com/flyer", "flyer-direct": "https://www.goodogdays.com/?utm_source=local_businesses&utm_medium=print&utm_campaign=business_handouts&utm_content=flyer_qr"]
for (name,url) in urls {
 let f = CIFilter(name:"CIQRCodeGenerator")!
 f.setValue(Data(url.utf8),forKey:"inputMessage")
 f.setValue("Q",forKey:"inputCorrectionLevel")
 let qr = f.outputImage!, n = Int(f.outputImage!.extent.width)
 var data = [UInt8](repeating:0,count:n*n*4)
 CIContext().render(qr,toBitmap:&data,rowBytes:n*4,bounds:qr.extent,format:.RGBA8,colorSpace:CGColorSpaceCreateDeviceRGB())
 let side = n+8, scale = 24, pixels = side*24
 var pngData = [UInt8](repeating:255,count:pixels*pixels*4)
 var rects = ""
 for y in 0..<n { for x in 0..<n {
  if data[(y*n+x)*4] < 128 {
   rects += "<rect x=\"\(x+4)\" y=\"\(y+4)\" width=\"1\" height=\"1\"/>"
   for py in (y+4)*scale..<(y+5)*scale { for px in (x+4)*scale..<(x+5)*scale {
    let i = (py*pixels+px)*4
    pngData[i] = 15; pngData[i+1] = 41; pngData[i+2] = 66
   }}
  }
 }}
 let svg = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 \(side) \(side)\" width=\"1200\" height=\"1200\" shape-rendering=\"crispEdges\"><rect width=\"100%\" height=\"100%\" fill=\"white\"/><g fill=\"#0f2942\">\(rects)</g></svg>"
 try svg.write(toFile:"\(out)/\(name).svg",atomically:true,encoding:.utf8)
 let provider = CGDataProvider(data:Data(pngData) as CFData)!
 let cg = CGImage(width:pixels,height:pixels,bitsPerComponent:8,bitsPerPixel:32,bytesPerRow:pixels*4,space:CGColorSpaceCreateDeviceRGB(),bitmapInfo:CGBitmapInfo(rawValue:CGImageAlphaInfo.premultipliedLast.rawValue),provider:provider,decode:nil,shouldInterpolate:false,intent:.defaultIntent)!
 let dest = CGImageDestinationCreateWithURL(URL(fileURLWithPath:"\(out)/\(name).png") as CFURL,"public.png" as CFString,1,nil)!
 CGImageDestinationAddImage(dest,cg,nil); CGImageDestinationFinalize(dest)
 let req = VNDetectBarcodesRequest()
 try VNImageRequestHandler(cgImage:cg).perform([req])
 guard req.results?.first?.payloadStringValue == url else { fatalError("Decode failed") }
 print("Verified \(name): \(url)")
}
