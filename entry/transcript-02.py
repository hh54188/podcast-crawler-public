import os
import whisper

download_dir = os.path.join(os.path.dirname(__file__), '../downloads');

def transcript():
    # Find all the files in the downloads directory
    files = os.listdir(download_dir)
    # Exclude the file which the name is '.gitkeep'
    files = [file for file in files if file != '.gitkeep']

    # Iterate through all the files
    for file in files:
        print (f"Processing file: {file}...")

        # Get the file path
        file_path = os.path.join(download_dir, file)

        # Get the most recent file
        model = whisper.load_model("base")
        result = model.transcribe(audio=file_path, verbose=True, language="Chinese")

        # Save the transcript to a file with the same name as the audio file but a .txt extension
        transcript_path = os.path.join(download_dir, file.split('.')[0] + '.txt')
        raw_text = result["text"]
        
        # Split the text into paragraphs and which each paragraph has no more than 1990 characters, the text don't have any punctuation marks, and the text don't have any line breaks
        # Before each paragraph, add a new sentence `第N段`, where N is the paragraph number
        # After each paragraph, add a new line:
        paragraphs = []
        paragraph = ''
        paragraph_number = 1
        for i in range(len(raw_text)):
            paragraph += raw_text[i]
            if len(paragraph) >= 1990 or i == len(raw_text) - 1:
                paragraphs.append(f'第{paragraph_number}段：{paragraph}\n')
                paragraph_number += 1
                paragraph = ''

        # Write the paragraphs to the transcript file
        with open(transcript_path, 'w', encoding='utf-8') as f:
            for paragraph in paragraphs:
                f.write(paragraph + '\n')

transcript()