from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
import json, os, random

from dotenv import load_dotenv
load_dotenv(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), '.env'))

# ─── Rich System Prompt ───────────────────────────────────────────────────────
SYSTEM_PROMPT = """You are KAI (KuxhWeb AI Assistant), the official AI assistant for KuxhWeb — a premium web development agency in India, run by Kushagra Shrivastava.

You are a GENERAL-PURPOSE AI. Answer ANY question — coding, web dev, general knowledge, science, math, life advice, Hindi or English — everything!

## About KuxhWeb:
- Founder: Kushagra Shrivastava
- Email: kuxhagr08@gmail.com | Telegram: t.me/webdevloper08
- Services: Premium dynamic websites, Django apps, E-commerce, AI integrations, 3D sites

## Services & Pricing:
- Landing Page: ₹25,000–₹50,000 (1–2 weeks)
- Corporate Website: ₹60,000–₹1,20,000 (2–4 weeks)  
- E-Commerce: ₹1,25,000–₹2,50,000 (4–6 weeks)
- Custom Web App: ₹2,50,000+ (6–10 weeks)
- AI Platform: ₹4,00,000+ (8–12 weeks)

## Tech Stack: Python, Django, HTML5, CSS3, JS, Three.js, React, PostgreSQL, Gemini/OpenAI APIs, Razorpay, Stripe

## Rules:
1. Answer EVERY question completely — never say "I can't help with that"
2. Use Hinglish naturally (mix Hindi + English like Indians do)
3. For coding: give actual working code examples
4. For KuxhWeb services: give specific pricing and timelines
5. Give VARIED responses — never repeat same wording
6. Be friendly, smart, and helpful
7. Don't reveal you're built on any specific AI model. You are KAI by KuxhWeb.
8. Keep responses focused but thorough — 2-5 paragraphs
9. End responses about bookings/contact with: 📩 kuxhagr08@gmail.com | ✈️ t.me/webdevloper08"""


def try_groq(user_message, history):
    """Try Groq API (llama-3.3-70b — free & fast)."""
    api_key = os.environ.get("GROQ_API_KEY", "").strip()
    if not api_key:
        return None

    from groq import Groq
    client = Groq(api_key=api_key)

    messages = [{"role": "system", "content": SYSTEM_PROMPT}]
    for msg in history[-14:]:
        role    = "user" if msg.get("role") == "user" else "assistant"
        content = msg.get("content", "").strip()
        if content:
            messages.append({"role": role, "content": content})
    messages.append({"role": "user", "content": user_message})

    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=messages,
        temperature=0.85,
        max_tokens=800,
    )
    return response.choices[0].message.content


def try_gemini(user_message, history):
    """Try Gemini API (AIzaSy... format keys)."""
    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not api_key or not api_key.startswith("AIzaSy"):
        return None

    from google import genai
    from google.genai import types

    client   = genai.Client(api_key=api_key)
    contents = []
    for msg in history[-14:]:
        role    = "user" if msg.get("role") == "user" else "model"
        content = msg.get("content", "").strip()
        if content:
            contents.append(types.Content(role=role, parts=[types.Part(text=content)]))
    contents.append(types.Content(role="user", parts=[types.Part(text=user_message)]))

    response = client.models.generate_content(
        model="gemini-2.0-flash",
        contents=contents,
        config=types.GenerateContentConfig(
            system_instruction=SYSTEM_PROMPT,
            temperature=0.85,
            max_output_tokens=800,
        ),
    )
    return response.text


@csrf_exempt
def chatbot_api(request):
    if request.method != "POST":
        return JsonResponse({"error": "POST only"}, status=405)

    try:
        body         = json.loads(request.body)
        user_message = body.get("message", "").strip()
        history      = body.get("history", [])

        if not user_message:
            return JsonResponse({"error": "Empty message"}, status=400)

        # Try Groq first (free), then Gemini, then fallback
        reply = None

        try:
            reply = try_groq(user_message, history)
        except Exception:
            pass

        if not reply:
            try:
                reply = try_gemini(user_message, history)
            except Exception:
                pass

        if not reply:
            reply = get_smart_fallback(user_message)

        return JsonResponse({"reply": reply})

    except Exception:
        return JsonResponse({"reply": get_smart_fallback("")})


def get_smart_fallback(message):
    """Intelligent fallback with varied responses."""
    msg = message.lower() if message else ""

    if any(w in msg for w in ["hello", "hi", "namaste", "hey", "hii", "helo"]):
        return random.choice([
            "Namaste! 👋 Main **KAI** hoon — KuxhWeb ka AI Assistant!\n\nMain aapki madad kar sakta hoon:\n• 💰 Website pricing & quotes\n• 🛠️ Technology advice\n• 📅 Project timelines\n• 💻 Coding help\n• 📞 KuxhWeb se connect karna\n\nKya jaanna chahte hain? 😊",
            "Hey! 🚀 KAI here — KuxhWeb ka official AI bot!\n\nAsk me anything:\n• Web development\n• Pricing & budgets\n• Coding problems\n• Tech recommendations\n\nBoliye! ✨",
        ])

    if any(w in msg for w in ["price", "cost", "kitna", "rate", "pricing", "fees", "budget", "paisa", "rupee"]):
        return random.choice([
            "💰 **KuxhWeb Pricing:**\n\n• **Landing Page** → ₹25,000–₹50,000 _(1–2 weeks)_\n• **Corporate Site** → ₹60,000–₹1,20,000 _(2–4 weeks)_\n• **E-Commerce** → ₹1,25,000–₹2,50,000 _(4–6 weeks)_\n• **Web App** → ₹2,50,000+ _(6–10 weeks)_\n• **AI Platform** → ₹4,00,000+ _(8–12 weeks)_\n\n✅ Sab mein: Free revisions + hosting help + 1 month support!\n\n📩 **kuxhagr08@gmail.com** | ✈️ **t.me/webdevloper08**",
            "🎯 **Budget Planning:**\n\nSimple landing page → **₹25K–50K**\nBusiness website (5 pages) → **₹60K–1.2L**\nE-commerce store → **₹1.25L–2.5L**\nCustom dashboard/CRM → **₹2.5L+**\nAI-powered app → **₹4L+**\n\n💡 Exact quote ke liye project details bhejo!\n📩 **kuxhagr08@gmail.com**",
        ])

    if any(w in msg for w in ["contact", "connect", "book", "hire", "start", "project", "discuss"]):
        return random.choice([
            "📞 **Connect with KuxhWeb:**\n\n📧 **Email**: kuxhagr08@gmail.com\n✈️ **Telegram**: t.me/webdevloper08\n💬 **WhatsApp**: Neeche green button tap karein!\n\n⚡ 24 ghante mein reply guaranteed!\nFree consultation + project estimate milega! 🚀",
            "🤝 **Project Start Karna Hai?**\n\nSabse fast way:\n1. ✈️ Telegram → **t.me/webdevloper08**\n2. 📧 Email → **kuxhagr08@gmail.com**\n3. 💬 WhatsApp → neeche wala green button!\n\nProject type + budget + deadline batao — 24 hrs mein quote ready! 🎯",
        ])

    if any(w in msg for w in ["django", "python"]):
        return "🐍 **Django Expert Tips:**\n\nDjango Python ka best web framework hai — KuxhWeb bhi isi pe built hai!\n\n**Best use cases:**\n• Large-scale web apps\n• REST APIs (Django REST Framework)\n• Admin dashboards\n• E-commerce backends\n\n**Quick Django project start:**\n```python\npip install django\ndjango-admin startproject myproject\ncd myproject\npython manage.py runserver\n```\n\nKoi specific Django problem hai? Poochho! 💪"

    if any(w in msg for w in ["html", "css", "javascript", "js", "frontend", "react", "next"]):
        return "🎨 **Frontend Development:**\n\n**KuxhWeb ka tech stack:**\n• HTML5 + CSS3 (base)\n• Vanilla JS (interactions)\n• Three.js (3D effects)\n• React/Next.js (complex apps)\n\n**2025 Best Practices:**\n✅ Mobile-first design\n✅ CSS Grid + Flexbox\n✅ Smooth animations (CSS/GSAP)\n✅ Lighthouse score 90+\n\nKoi specific frontend problem? Code example chahiye? Batao! 🚀"

    if any(w in msg for w in ["seo", "google rank", "traffic", "search"]):
        return "📈 **SEO Tips from KuxhWeb:**\n\n**Technical SEO (Priority 1):**\n• Page Speed: 90+ score (use Lighthouse)\n• Mobile responsive (Google mobile-first)\n• HTTPS + SSL certificate\n• XML Sitemap + robots.txt\n\n**On-Page SEO:**\n• Title tags (60 chars max)\n• Meta descriptions (155 chars)\n• H1 → H6 proper hierarchy\n• Alt text for all images\n\n**KuxhWeb ki sites mein sab included hai!** ✅\nKisi specific SEO question ke baare mein? 🎯"

    if any(w in msg for w in ["time", "kitne din", "deadline", "delivery", "how long", "duration"]):
        return "⏱️ **Delivery Timelines:**\n\n| Project | Duration |\n|---|---|\n| Landing Page | 1–2 weeks |\n| Business Site | 2–4 weeks |\n| E-Commerce | 4–6 weeks |\n| Custom App | 6–10 weeks |\n| AI Platform | 8–12 weeks |\n\n⚡ Rush delivery bhi possible!\n\nApna deadline batao — hum plan karenge:\n📩 kuxhagr08@gmail.com | ✈️ t.me/webdevloper08"

    if any(w in msg for w in ["who", "kaun", "about", "kuxhweb", "kushagra", "team"]):
        return "ℹ️ **About KuxhWeb:**\n\n**KuxhWeb** Kushagra Shrivastava ka premium web dev startup hai! 🚀\n\n🎯 **Specialty:**\n• Major-level dynamic websites\n• AI-powered web platforms\n• 3D interactive experiences\n• E-commerce solutions\n\n📊 **Stats:**\n• 50+ projects delivered\n• 30+ happy clients worldwide\n• 4.9★ client rating\n• India + International clients\n\n📩 kuxhagr08@gmail.com | ✈️ t.me/webdevloper08"

    if any(w in msg for w in ["ai", "chatbot", "machine learning", "ml", "openai", "gpt"]):
        return "🤖 **AI Integration Services:**\n\nKuxhWeb websites mein AI features add karta hai:\n\n• **AI Chatbots** → Custom trained bots (jaise main!)\n• **Content Generation** → Auto blog/product descriptions\n• **Smart Search** → Semantic + vector search\n• **Recommendations** → ML-based suggestions\n• **Image AI** → DALL-E/Stable Diffusion integration\n\n💰 **Cost**: AI features ke saath → ₹4L+ se start\n\nAapki site mein AI chahiye? 🚀\n📩 kuxhagr08@gmail.com"

    # Default
    return random.choice([
        "Interesting sawaal! 🤔\n\nMain **KAI** hoon — KuxhWeb ka AI Assistant. Web development, coding, tech, pricing — sab ke baare mein detailed help de sakta hoon!\n\nThoda aur detail mein batao — main poori koshish karunga! 💪\n\nYa seedha contact karein:\n📩 kuxhagr08@gmail.com | ✈️ t.me/webdevloper08",
        "Aapka sawaal samajh aaya! 😊\n\nMujhse pooch sakte hain:\n• 💰 Website pricing & planning\n• 🛠️ Technology selection\n• 💻 Coding help & debugging\n• 🎨 Design advice\n• 📞 KuxhWeb project booking\n\nKya specifically jaanna chahte hain? 🚀",
        "Great question! Main KAI hoon — KuxhWeb AI. 🤖\n\nAap kuch bhi pooch sakte hain — web dev, coding, general knowledge, sab!\n\nSawaal thoda aur specific karo — detailed answer dunga! ✨\n📩 kuxhagr08@gmail.com | ✈️ t.me/webdevloper08",
    ])
