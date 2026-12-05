# Flash-Lanches — Frontend

Interface React + Vite + Tailwind CSS.

## Requisitos
- Node.js 20 ou superior (recomendado)
- npm
- Backend Flash-Lanches em execução

## Instalação
```bash
npm install
cp .env.example .env
npm run dev
```

A aplicação usa `VITE_API_URL` para localizar o backend. Em desenvolvimento, o padrão é `http://localhost:3000`. Em produção, configure essa variável com a URL pública da API e gere novamente o build (`npm run build`).

## Funcionalidades conectadas à API
- Cardápio consultado em `GET /products`.
- Cadastro e desativação de produtos.
- Cadastro e listagem de clientes.
- Criação e consulta de pedidos.
- Atualização do fluxo de pedidos na cozinha.

O cardápio mantém itens demonstrativos como fallback quando a API ainda não possui produtos ou está indisponível. Pedidos e cadastros exigem a API ativa.
