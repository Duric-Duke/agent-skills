// encode-video.swift: re-encode a phone video for the web at its original size with a lower bitrate
// (H.264 + AAC, fast-start MP4), using macOS's built-in AVFoundation (no ffmpeg needed).
// Build once:  swiftc -O encode-video.swift -o encode-video
// Use:         ./encode-video input.mp4 output.mp4 [video-bitrate=850000]
// About 850 kbps suits 848x478 phone video: an 18.5 MB, 82 s clip became 9.3 MB at the same size.
import AVFoundation
guard CommandLine.arguments.count >= 3 else { print("usage: encode-video <input> <output> [bitrate]"); exit(2) }
let src = URL(fileURLWithPath: CommandLine.arguments[1]), dst = URL(fileURLWithPath: CommandLine.arguments[2])
let bitrate = CommandLine.arguments.count > 3 ? (Int(CommandLine.arguments[3]) ?? 850_000) : 850_000
try? FileManager.default.removeItem(at: dst)
let asset = AVURLAsset(url: src)
let vt = asset.tracks(withMediaType: .video)[0]; let at = asset.tracks(withMediaType: .audio).first
let reader = try! AVAssetReader(asset: asset); let writer = try! AVAssetWriter(outputURL: dst, fileType: .mp4)
writer.shouldOptimizeForNetworkUse = true
let vOut = AVAssetReaderTrackOutput(track: vt, outputSettings: [kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_420YpCbCr8BiPlanarVideoRange]); reader.add(vOut)
let size = vt.naturalSize.applying(vt.preferredTransform)
let vIn = AVAssetWriterInput(mediaType: .video, outputSettings: [AVVideoCodecKey: AVVideoCodecType.h264, AVVideoWidthKey: abs(size.width), AVVideoHeightKey: abs(size.height),
  AVVideoCompressionPropertiesKey: [AVVideoAverageBitRateKey: bitrate, AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel, AVVideoMaxKeyFrameIntervalKey: 60]])
vIn.expectsMediaDataInRealTime = false; writer.add(vIn)
var aOut: AVAssetReaderTrackOutput? = nil; var aIn: AVAssetWriterInput? = nil
if let at = at { aOut = AVAssetReaderTrackOutput(track: at, outputSettings: [AVFormatIDKey: kAudioFormatLinearPCM]); reader.add(aOut!)
  aIn = AVAssetWriterInput(mediaType: .audio, outputSettings: [AVFormatIDKey: kAudioFormatMPEG4AAC, AVNumberOfChannelsKey: 2, AVSampleRateKey: 44100, AVEncoderBitRateKey: 96_000]); writer.add(aIn!) }
reader.startReading(); writer.startWriting(); writer.startSession(atSourceTime: .zero)
let g = DispatchGroup()
func pump(_ i: AVAssetWriterInput, _ o: AVAssetReaderTrackOutput, _ q: String) { g.enter(); i.requestMediaDataWhenReady(on: DispatchQueue(label: q)) {
  while i.isReadyForMoreMediaData { if let b = o.copyNextSampleBuffer() { i.append(b) } else { i.markAsFinished(); g.leave(); return } } } }
pump(vIn, vOut, "v"); if let i = aIn, let o = aOut { pump(i, o, "a") }
g.wait(); let s = DispatchSemaphore(value: 0); writer.finishWriting { s.signal() }; s.wait()
print(writer.status == .completed ? "done" : "failed \(String(describing: writer.error))")
