// Exact video frames to JPEG with macOS AVFoundation (no ffmpeg here). JXA script:
// osascript -l JavaScript dev/tools/extract-frames.js <video> <outDir> <startS> <endS> <fps> <width>
$.NSBundle.bundleWithPath('/System/Library/Frameworks/AVFoundation.framework').load;
ObjC.import('AVFoundation'); ObjC.import('AppKit'); ObjC.import('CoreMedia');
function run(argv) {
  const [src, out, start, end, fps, width] = argv;
  const asset = $.NSClassFromString("AVURLAsset").URLAssetWithURLOptions($.NSURL.fileURLWithPath(src), $());
  const gen = $.NSClassFromString("AVAssetImageGenerator").assetImageGeneratorWithAsset(asset);
  gen.appliesPreferredTrackTransform = true;
  gen.requestedTimeToleranceBefore = $.CMTimeMake(0, 600);
  gen.requestedTimeToleranceAfter = $.CMTimeMake(0, 600);
  gen.maximumSize = $.CGSizeMake(+width, 0);
  $.NSFileManager.defaultManager.createDirectoryAtPathWithIntermediateDirectoriesAttributesError(out, true, $(), $());
  const n = Math.round((+end - +start) * +fps); let ok = 0;
  for (let i = 0; i < n; i++) {
    const t = $.CMTimeMakeWithSeconds(+start + i / +fps, 600);
    const err = Ref();
    const img = gen.copyCGImageAtTimeActualTimeError(t, null, err);
    let rep; try { rep = $.NSBitmapImageRep.alloc.initWithCGImage(img); } catch (e) { break; }
    const data = rep.representationUsingTypeProperties($.NSBitmapImageFileTypeJPEG, $({ NSImageCompressionFactor: 0.85 }));
    data.writeToFileAtomically(out + '/' + String(i).padStart(4, '0') + '.jpg', true); ok++;
  }
  return ok + ' frames';
}
