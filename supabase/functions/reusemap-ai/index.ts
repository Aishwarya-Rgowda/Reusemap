// Supabase Edge Function: reusemap-ai
// Deploy this function and add GEMINI_API_KEY as a Supabase Function secret.
const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS"};
Deno.serve(async(req)=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
 if(req.method!=="POST")return new Response(JSON.stringify({error:"Method not allowed"}),{status:405,headers:{...cors,"Content-Type":"application/json"}});
 try{
  const {message}=await req.json();
  if(typeof message!=="string"||!message.trim()||message.length>1500)return new Response(JSON.stringify({error:"Please send a question under 1500 characters."}),{status:400,headers:{...cors,"Content-Type":"application/json"}});
  const key=Deno.env.get("GEMINI_API_KEY");
  if(!key)return new Response(JSON.stringify({error:"AI service is not configured."}),{status:503,headers:{...cors,"Content-Type":"application/json"}});
  const prompt="You are ReUseMap AI, a helpful assistant for a community platform where people give away useful items and request items for free. Answer the user's question in the same language they used. If they mix languages, respond naturally in that mix. Understand and respond to any language you can. Be friendly, concise, practical, and culturally respectful. Explain ReUseMap signup, browsing, listing items, requesting items, and safe public pickup. Do not claim features that do not exist: built-in chat, image uploads, payments, identity verification, delivery, and automatic location tracking are not available. Sharing is free. Never ask for passwords, OTPs, API keys, or sensitive personal information. For unrelated questions, briefly help if appropriate and gently mention your ReUseMap role. User question:\n"+message.trim();
  const response=await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key="+encodeURIComponent(key),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({contents:[{parts:[{text:prompt}]}],generationConfig:{temperature:0.5,maxOutputTokens:700}})});
  const result=await response.json();
  if(!response.ok)throw new Error(result?.error?.message||"AI provider request failed");
  const reply=result?.candidates?.[0]?.content?.parts?.map(p=>p.text||"").join("").trim();
  if(!reply)throw new Error("The AI did not return a response.");
  return new Response(JSON.stringify({reply}),{headers:{...cors,"Content-Type":"application/json"}});
 }catch(error){return new Response(JSON.stringify({error:error.message||"Unable to answer right now."}),{status:500,headers:{...cors,"Content-Type":"application/json"}})}
});
