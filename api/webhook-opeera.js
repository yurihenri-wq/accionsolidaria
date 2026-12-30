
import crypto from 'crypto';
export const config={api:{bodyParser:false}};
export default async function handler(req,res){
  const chunks=[]; for await(const c of req) chunks.push(c);
  const raw=Buffer.concat(chunks);
  const secret=process.env.OPEERA_WEBHOOK_SECRET||'';
  const sig=String(req.headers['x-opeera-signature']||'').replace('sha256=','');
  const expected=crypto.createHmac('sha256',secret).update(raw).digest('hex');
  if(!secret||sig.length!==expected.length||!crypto.timingSafeEqual(Buffer.from(sig),Buffer.from(expected)))
    return res.status(400).send('invalid signature');
  let ev={}; try{ev=JSON.parse(raw.toString())}catch{}
  if(ev.event==='payment.paid'){
    // Sem banco de dados, o progresso não persiste na Vercel.
    // Configure KV_REST_API_URL/KV_REST_API_TOKEN (Upstash/Vercel KV) para somar automaticamente.
    const {KV_REST_API_URL,KV_REST_API_TOKEN}=process.env;
    const tx=ev.data?.transaction_id, amount=Number(ev.data?.amount||0);
    if(KV_REST_API_URL&&KV_REST_API_TOKEN&&tx&&amount>0){
      const h={Authorization:'Bearer '+KV_REST_API_TOKEN};
      const seen=await fetch(`${KV_REST_API_URL}/sadd/doacoes_pagas/${encodeURIComponent(tx)}`,{headers:h}).then(r=>r.json()).catch(()=>({}));
      if(seen.result===1){
        await fetch(`${KV_REST_API_URL}/incrbyfloat/recaudado_mxn/${amount}`,{headers:h});
        await fetch(`${KV_REST_API_URL}/incr/donantes`,{headers:h});
      }
    }
  }
  return res.status(200).send('ok'); // ping e eventos não tratados também 200
}
