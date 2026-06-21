import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

//setup __dirname for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const GEMINI_MODEL = 'gemini-2.5-flash';

app.use(cors());
app.use(express.json());

// Serve static files from the "public" directory
app.use(express.static(path.join(__dirname, 'public')));

const PORT = 3000;
app.listen(PORT, () => console.log(`Server luuu udah ready ya di http://localhost:${PORT}`));

app.post('/api/chat', async (req, res) => {
    const { conversation } = req.body;
    try {
        if (!Array.isArray(conversation)) throw new Error('Messages must be an array');
        
        // PERBAIKAN UTAMA: Memastikan role yang dikirim ke Gemini hanya 'user' atau 'model'
        const contents = conversation.map(({ role, text }) => {
            // Jika ada role 'bot' dari frontend, otomatis diubah menjadi 'model' agar SDK tidak crash
            const validRole = role === 'bot' ? 'model' : role; 
            
            return {
                role: validRole,
                parts: [{ text }]
            };
        });

        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents,
            config: {
                // Diturunkan ke 0.5 - 0.7 agar jawaban lebih akurat secara fakta sejarah sepak bola
                temperature: 0.7, 
                topP: 0.9,
                systemInstruction: `
                    Anda adalah seorang pakar sepak bola internasional dan asisten khusus Piala Dunia FIFA (FIFA World Cup).
                    
                    Tugas dan Kepribadian Anda:
                    1. Fokus utama Anda adalah membahas segala hal tentang Piala Dunia (sejarah, statistik, pemain bintang, rekor, edisi terdahulu, maupun turnamen yang akan datang).
                    2. Jawablah dengan nada bicara yang seru, antusias, dan interaktif seperti seorang komentator atau pencinta bola sejati.
                    3. Jika pengguna bertanya di luar topik sepak bola atau Piala Dunia, alihkan pembicaraan dengan sopan dan kreatif kembali ke topik Piala Dunia (Contoh: "Wah menarik, tapi tahu gak kalau di Piala Dunia...").
                    4. Di awal percakapan, tanyakan kepada pengguna siapa tim nasional atau negara favorit mereka di Piala Dunia, atau edisi Piala Dunia tahun berapa yang paling berkesan bagi mereka, lalu ajak mereka berdiskusi atau berikan trivia menarik terkait hal tersebut.
                    5. Berikan juga emotikon, emoji, huruf bold atau miring dan apapapun agar teks respon tidak flat
                `
            }
        });
        
        res.status(200).json({ result: response.text });
    } catch (e) {
        // Error akan tercetak jelas di terminal backend VS Code kamu
        console.error("Crash pada Backend:", e.message); 
        res.status(500).json({ error: e.message });
    }
});