# Lume

## Testar no computador
1. Instale o Node.js (18 ou mais novo).
2. Crie uma chave de API em https://console.anthropic.com e defina um limite de gastos.
3. Na pasta do projeto:
   - Mac/Linux: `ANTHROPIC_API_KEY=sua_chave npm start`
   - Windows (PowerShell): `$env:ANTHROPIC_API_KEY="sua_chave"; npm start`
4. Abra http://localhost:3000

## Colocar no ar
1. Envie a pasta para um repositório no GitHub.
2. Numa hospedagem de Node.js (Render ou Railway, por exemplo), crie um serviço a partir do repositório.
3. Comando de início: `npm start`. Variável de ambiente: `ANTHROPIC_API_KEY`.
4. Se quiser, ligue um domínio próprio.

Nunca coloque a chave no código nem no GitHub.

## Ainda falta
Login, banco de dados e pagamento dos planos Pro e Premium.
O limite grátis é contado por IP e zera se o servidor reiniciar.
