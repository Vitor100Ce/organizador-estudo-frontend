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
cd ~/projetos/organizador-estudos-frontend/organizador-estudo-frontend
npm install
npm run dev
```

O Vite encaminha as chamadas `/api` para `http://127.0.0.1:8000`. Para trocar o endereço do backend, crie um `.env.local` com:

```env
VITE_API_PROXY_TARGET=http://127.0.0.1:8000
```

## Funcionalidades disponíveis

- Listar e consultar cursos, com resumo de disciplinas e aulas.
- Cadastrar, editar e excluir cursos.
- Atualizar o curso por completo (`PUT`) ou alterar somente a meta diária (`PATCH`).
- Listar e cadastrar disciplinas dentro de um curso.
- Editar disciplinas por completo (`PUT`) ou atualizar somente o nome (`PATCH`).
- Excluir disciplinas.
- Buscar cursos pelo nome ou descrição.
- Alternar entre os temas claro e escuro.

Calendário, aulas e desempenho aparecem como funcionalidades futuras.
