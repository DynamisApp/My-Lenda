# Theo&Pai A Lenda — versão 0.1.0

Protótipo PWA privado para acompanhar treinos, medidas, hábitos, exames e feedbacks.

## Estado atual
- Interface responsiva para celular e desktop.
- Navegação: visão geral, treinos, saúde, exames, feedbacks e configurações.
- Agenda de treino inicial de 5 dias e biblioteca com instruções escritas.
- Registro de medidas e feedbacks salvo apenas no `localStorage` do navegador.
- Exportação JSON dos dados locais.
- Estrutura inicial de integração Supabase e SQL com RLS.
- Manifest PWA e ícone instalável.

**Importante:** esta versão é um protótipo de interface. Não use para armazenar exames ou dados clínicos reais. O `localStorage` não é um cofre seguro, não há autenticação ativa, upload de exames nem sincronização entre dispositivos. O botão de seleção de arquivo apenas mostra o nome local e não faz upload.

## Executar localmente
Requer Node.js 20+.

```bash
npm install
npm run dev
```

## Build de produção

```bash
npm run build
npm run preview
```

## Configurar Supabase na próxima etapa
1. Crie um projeto Supabase privado.
2. Copie `.env.example` para `.env.local` e preencha URL e chave pública anon.
3. Execute `supabase/schema.sql` no SQL Editor.
4. Crie o bucket `private-exams` com acesso público desativado.
5. Configure e teste políticas de Storage, autenticação, recuperação de conta e RLS.
6. Só então implementar login, persistência remota e upload com caminhos no formato `<user_id>/<arquivo>`.

Nunca coloque `service_role` no frontend. Nunca versionar `.env.local`, exames ou exports com dados pessoais.

## Publicação
O repositório deve ser privado. A hospedagem Vercel deve receber apenas as variáveis `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`. Antes de publicar, revisar segurança, política de privacidade, backup e regras de acesso.

## Próximas entregas
- Autenticação individual Supabase.
- Persistência remota de medidas, treinos e feedbacks.
- Upload e visualização de exames no bucket privado.
- Relatório PDF/CSV com intervalo de datas.
- Gráficos de evolução e registro histórico (não apenas valor atual).
- Conteúdo visual de exercícios com vídeos/fotos e revisão técnica.
