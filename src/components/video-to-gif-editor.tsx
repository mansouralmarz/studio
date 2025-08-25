
"use client";

import { useState, useRef, useEffect } from 'react';
import { FFmpeg } from '@ffmpeg/ffmpeg';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Loader2, Scissors, Rabbit } from 'lucide-react';

const baseURL = 'https://unpkg.com/@ffmpeg/core@0.12.6/dist/umd'

export function VideoToGifEditor({
  videoFile,
  isOpen,
  onClose,
  onGifCreated,
}: {
  videoFile: File | null;
  isOpen: boolean;
  onClose: () => void;
  onGifCreated: (gifUrl: string) => void;
}) {
  const [ffmpeg, setFfmpeg] = useState<FFmpeg | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [trimRange, setTrimRange] = useState([0, 0]);
  const [speed, setSpeed] = useState(1);
  const [progress, setProgress] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoSrc, setVideoSrc] = useState<string | null>(null);
  const [videoDuration, setVideoDuration] = useState(0);

  useEffect(() => {
    const loadFFmpeg = async () => {
      setIsLoading(true);
      const ffmpegInstance = new FFmpeg();
      ffmpegInstance.on('log', ({ message }) => {
        console.log(message);
      });
      ffmpegInstance.on('progress', ({ progress }) => {
        setProgress(Math.round(progress * 100));
      });
      
      const workerURL = URL.createObjectURL(new Blob([`
        importScripts("${baseURL}/ffmpeg-core.js");
      `], { type: 'text/javascript' }));

      await ffmpegInstance.load({ workerURL });

      setFfmpeg(ffmpegInstance);
      setIsLoading(false);
    };
    if (isOpen) {
      loadFFmpeg();
    }
  }, [isOpen]);
  
  useEffect(() => {
      if (videoFile && videoRef.current) {
          const url = URL.createObjectURL(videoFile);
          setVideoSrc(url);
          
          const videoElement = videoRef.current;
          videoElement.src = url;
          
          const handleMetadata = () => {
              if(isFinite(videoElement.duration)) {
                setVideoDuration(videoElement.duration);
                setTrimRange([0, videoElement.duration]);
              }
          };

          videoElement.addEventListener('loadedmetadata', handleMetadata);

          return () => {
            URL.revokeObjectURL(url);
            videoElement.removeEventListener('loadedmetadata', handleMetadata);
          }
      }
  }, [videoFile, isOpen]);

  const handleGenerateGif = async () => {
    if (!ffmpeg || !videoFile || !videoRef.current) return;
    setIsProcessing(true);
    setProgress(0);

    const startTime = trimRange[0];
    const duration = trimRange[1] - trimRange[0];
    
    await ffmpeg.writeFile('input.mp4', new Uint8Array(await videoFile.arrayBuffer()));
    
    const command = [
        '-i', 'input.mp4',
        '-ss', `${startTime}`,
        '-t', `${duration}`,
        '-vf', `fps=15,scale=320:-1:flags=lanczos,setpts=${1/speed}*PTS`,
        'output.gif'
    ];

    await ffmpeg.exec(command);

    const data = await ffmpeg.readFile('output.gif');
    const gifUrl = URL.createObjectURL(new Blob([data], { type: 'image/gif' }));
    onGifCreated(gifUrl);
    setIsProcessing(false);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[525px]">
        <DialogHeader>
          <DialogTitle>Create a GIF</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
            {videoSrc && (
                <video ref={videoRef} src={videoSrc} controls className="w-full rounded-md" muted loop />
            )}
          
            {isLoading && (
                <div className="flex flex-col items-center justify-center p-8 space-y-2">
                    <Loader2 className="h-8 w-8 animate-spin" />
                    <p>Loading editor...</p>
                </div>
            )}

            {!isLoading && isProcessing && (
                <div className="space-y-2">
                    <Progress value={progress} />
                    <p className="text-sm text-center text-muted-foreground">Generating GIF... ({progress}%)</p>
                </div>
            )}

            {!isLoading && !isProcessing && videoFile && (
            <div className="space-y-6">
                <div className="space-y-2">
                    <Label className="flex items-center gap-2"><Scissors /> Trim</Label>
                    <Slider
                        min={0}
                        max={videoDuration}
                        step={0.1}
                        value={[trimRange[0], trimRange[1]]}
                        onValueChange={(range) => setTrimRange(range)}
                        disabled={!isFinite(videoDuration) || videoDuration === 0}
                    />
                    <div className="flex justify-between text-xs text-muted-foreground">
                        <span>{trimRange[0].toFixed(1)}s</span>
                        <span>{trimRange[1].toFixed(1)}s</span>
                    </div>
                </div>

                <div className="space-y-2">
                    <Label className="flex items-center gap-2"><Rabbit /> Speed</Label>
                    <div className="flex gap-2">
                        {[0.5, 1, 1.5, 2].map(s => (
                            <Button key={s} variant={speed === s ? 'secondary' : 'outline'} onClick={() => setSpeed(s)}>
                                {s}x
                            </Button>
                        ))}
                    </div>
                </div>
            </div>
            )}
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button onClick={handleGenerateGif} disabled={isLoading || isProcessing || !isFinite(videoDuration) || videoDuration === 0}>
            {isProcessing ? <Loader2 className="animate-spin" /> : "Generate GIF"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
