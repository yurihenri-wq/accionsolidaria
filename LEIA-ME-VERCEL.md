# Vaquinha MX na Vercel + GitHub

A Vercel NÃO roda PHP — por isso esta versão usa funções serverless em `api/*.js`.

## 1. GitHub
1. Crie um repositório novo (pode ser privado), ex.: `vaquinha-caminhoneiro-mx`.
2. Suba TODOS os arquivos desta pasta (index.html, api/, vercel.json, .gitignore, .env.example, LEIA-ME).
3. NUNCA suba chaves reais para o GitHub. Só os nomes das variáveis vão no `.env.example`.

## 2. Vercel
1. vercel.com → Add New → Project → importe o repositório do GitHub.
2. Framework Preset: Other. Root Directory: raiz. Deploy.
3. Anote o endereço gerado, ex.: `https://vaquinha-caminhoneiro-mx.vercel.app`.

## 3. Variáveis (as chaves)
Vercel → projeto → Settings → Environment Variables. Adicione (Production):
- OPEERA_PUBLIC_KEY = chave pública NOVA da Opeera
- OPEERA_PRIVATE_KEY = chave privada NOVA (revogue a que foi colada no chat)
- OPEERA_WEBHOOK_SECRET = whsec_... do webhook
- SITE_URL = https://SEU-PROJETO.vercel.app (sem barra no fim)
- META_MXN = 103880
- RECAUDADO_BASE_MXN = 25970
Depois: Deployments → ... → Redeploy (variável nova só vale após novo deploy).

## 4. Webhook na Opeera
Painel Opeera → Webhooks → adicionar endpoint:
https://SEU-PROJETO.vercel.app/api/webhook-opeera
Copie o secret (Revelar) para OPEERA_WEBHOOK_SECRET na Vercel e faça Redeploy.
O ping de validação deve responder 200 e ativar o endpoint.

## 5. Barra de progresso automática (opcional, recomendado)
Sem banco de dados a Vercel não guarda as doações pagas: a barra fica nos $25,970 / 25%.
Para somar sozinha: crie um Redis no Upstash (ou Vercel KV) e adicione
KV_REST_API_URL e KV_REST_API_TOKEN nas Environment Variables + Redeploy.
O webhook soma só em payment.paid, sem duplicar (por transaction_id).

## 6. Teste
Teste primeiro com chaves sandbox pk_test_/sk_test_ (sandbox não dispara webhook).
Depois troque para as chaves de produção novas e faça uma doação real pequena para validar CLABE + webhook + barra.
