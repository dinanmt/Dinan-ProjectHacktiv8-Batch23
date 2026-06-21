const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

// Maintain conversation history for API requests
let conversationHistory = [];

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  // Add user message to chat display and history
  appendMessage('user', userMessage);
  conversationHistory.push({ role: 'user', text: userMessage });
  input.value = '';

  // Show thinking placeholder
  const thinkingElement = appendMessage('bot', 'Wait, im still Thinking...');
  
  // Ambil kontainer teksnya secara spesifik agar tidak merusak layout CSS Grid
  const textContainer = thinkingElement.querySelector('.message-text');

  try {
    // Send conversation to backend API
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        conversation: conversationHistory,
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status}`);
    }

    const data = await response.json();

    if (!data.result) {
      throw new Error('No response received');
    }

    const botReply = data.result;

    // Masukkan jawaban tepat di dalam .message-text
    if (textContainer) {
      textContainer.innerHTML = formatBoldOnly(botReply);
    }

    // Add bot response to history
    conversationHistory.push({ role: 'model', text: botReply });
  } catch (error) {
    console.error('Chat error:', error);

    const errorMessage = error.message.includes('Failed to fetch')
      ? 'Failed to get response from server.'
      : 'Sorry, no response received.';

    if (textContainer) {
      textContainer.textContent = errorMessage;
    }
  }
});

function appendMessage(sender, text) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  
  // Struktur HTML pengaman teks agar mengalir ke bawah dengan normal
  msg.innerHTML = `<div class="message-text">${formatBoldOnly(text)}</div>`;
  
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg;
}

function formatBoldOnly(text) {
  // Menggunakan library marked yang sudah kamu load di HTML
  // Ini otomatis menyulap ** menjadi tag bold, * menjadi miring, dan menghapus sisa karakter markdown liar
  return marked.parse(text);
}