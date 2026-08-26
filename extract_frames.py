import os
import glob
import cv2

def extract_frames():
    os.makedirs('frames', exist_ok=True)
    
    # Find the target video file
    video_files = glob.glob('*Open-pit*.mp4') + glob.glob('*.mp4')
    if not video_files:
        print("No video file found!")
        return
        
    video_path = video_files[0]
    print(f"Loading video: {video_path}")
    
    cap = cv2.VideoCapture(video_path)
    if not cap.isOpened():
        print("Could not open video file.")
        return
        
    total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    fps = cap.get(cv2.CAP_PROP_FPS)
    width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    
    print(f"Video Properties: {width}x{height} @ {fps:.2f}fps, Total Frames: {total_frames}")
    
    # Target 120-150 frames for butter-smooth scroll sequence
    target_count = 140
    step = max(1, total_frames // target_count)
    
    frame_idx = 0
    saved_count = 0
    
    # Clean previous frames if any
    for f in glob.glob('frames/*'):
        try:
            os.remove(f)
        except Exception:
            pass
            
    while cap.isOpened():
        ret, frame = cap.read()
        if not ret:
            break
            
        if frame_idx % step == 0 and saved_count < target_count:
            # Resize slightly if too huge for web, or keep crisp 1080p
            # 1920 or 1280 wide
            target_w = min(1920, width)
            target_h = int(height * (target_w / width))
            resized = cv2.resize(frame, (target_w, target_h), interpolation=cv2.INTER_AREA)
            
            out_filename = f"frames/frame_{saved_count+1:04d}.jpg"
            cv2.imwrite(out_filename, resized, [cv2.IMWRITE_JPEG_QUALITY, 88])
            saved_count += 1
            
        frame_idx += 1
        
    cap.release()
    print(f"Successfully extracted {saved_count} high-resolution frames into 'frames/' folder!")

if __name__ == '__main__':
    extract_frames()
