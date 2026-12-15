# Estuda — frontend

Interface React para o Organizador de Estudos, criada com Vite.

## Executar em desenvolvimento

Em um terminal, inicie a API Laravel:

```bash
cd ~/projetos/organizador-estudo-backend
php artisan serve
```

Em outro terminal, inicie o frontend:

```bash
cd ~/projetos/organizador-estudo-frontend
npm install
npm run devv
```

O Vite encaminha as chamadas `/api` para `http://127.0.0.1:8000`. Para trocar o endereço do backend, crie um `.env.local` com:

```env
VITE_API_PROXY_TARGET=http://127.0.0.1:8000
```

## Funcionalidades disponíveis

- Visão geral com metas diárias, tempo de estudo e itens pendentes.
- Criar, editar e excluir cursos, disciplinas e aulas.
- Agendar aulas, filtrar o cronograma e marcar itens concluídos ou pendentes.
- Calcular tempo estudado com base nas aulas concluídas no cronograma.
- Registrar resultados de questões e consultar o aproveitamento.
- Buscar cursos pelo nome ou descrição.
