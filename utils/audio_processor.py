import yt_dlp
from pydub import AudioSegment#for segmenting or chunking
import os

DOWNLOAD_DIR = 'downloades'
os.makedirs(DOWNLOAD_DIR,exist_ok=True)

def download_youtube_audio(url:str)->str:
     output_path=os.path.join(DOWNLOAD_DIR,"{title}s.%(ext)s")# ex: harshvoice.mp3
     ydl_opts={
          "format":"bestaudio/best",
          "outtmpt":output_path,
          "postprocessors":[
               {
                    "key":"FFmpegExtractAudio",
                    "preferredcodec":"wav",
                    "preferredquality":"192",
               }
          ],
          "quiet":True,#to know dowloading in the form while downloading
     }
     with yt_dlp.YoutubeDL(ydl_opts) as ydl:
          info=ydl.extract_info(url,download=True)
          filename=ydl.prepare_filename(info).replace(".webm",".wav").replace(".m4a",".wav")
     return filename

data=download_youtube_audio("https://www.youtube.com/watch?v=7HSSR1n8dgc")

def convert_to_wav(input_path:str)->str:
     """Convert any audio/video file to WAV format using pydub."""
     output_path=os.path.splitext(input_path)[0]+"_converted.wav"
     audio=AudioSegment.from_file(input_path)
     audio=audio.set_channels(1).set_frame_rate(16000)#16khz
     audio.export(output_path,format="wav")
     return output_path

data_final=convert_to_wav(data)

def chunck_audio(wav_path:str,chunk_minutes:int=10)->list:#for 10-6000000
     audio=AudioSegment.from_wav(wav_path)
     chunck_ms=chunk_minutes*60*1000#ex 50*60*1000=3000000

     chunks=[]

     for i,start in enumerate(range(0,len(audio),chunck_ms)):#(0,3000000,6000000)
          chunk=audio[start:start+chunck_ms]
          chunk_path=f"{wav_path}_chunk_{i}.wav"
          chunk.export(chunk_path,format="wav")

          chunks.append(chunk_path)
     return chunks

def process_input(source:str)->list:
     if source.startswith("http://") or source.startswith("https://"):
          print("Detected Youtube URL.Downloading audio..")
          wav_path=download_youtube_audio(source)

     else:
          print("detected local file.Converting to WAV....")
          wav_path=convert_to_wav(source)

     print("Chunking audio.....")
     chunks=chunck_audio(wav_path)
     print(f"Audio ready - {len(chunks)} chunk(s) created.")
     return chunks
