// copy
export async function copyToClipboard(text: string) {
  try {
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(text)
    } else {
      console.warn('Clipboard API not supported. Falling back to execCommand.');
      const textarea = document.createElement('textarea');
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      try {
        const successful = document.execCommand('copy');
        if (successful) {
          console.log('Text copied to clipboard successfully!');
        } else {
          console.error('Failed to copy text using execCommand.');
        }
      } catch (err) {
        console.error('Error copying text: ', err);
      }
      document.body.removeChild(textarea);
    }
  } catch (e) {
    console.error('Failed to copy text: ', e);
  }
}
//paste
export async function pasteFromClipboard() {
  try {
    if (navigator.clipboard) {
      const text = await navigator.clipboard.readText();
      return text;
    } else {
      console.warn('Clipboard API not supported. Falling back to execCommand.');
      const textarea = document.createElement('textarea');
      document.body.appendChild(textarea);
      textarea.focus();
      try {
        const successful = document.execCommand('paste');
        if (successful) {
          const text = textarea.value;
          document.body.removeChild(textarea);
          return text;
        } else {
          console.error('Failed to paste text using execCommand.');
          document.body.removeChild(textarea);
          return '';
        }
      } catch (err) {
        console.error('Error pasting text: ', err);
        document.body.removeChild(textarea);
        return '';
      }
    }
  } catch (e) {
    console.error('Failed to read from clipboard: ', e);
    return '';
  }
}