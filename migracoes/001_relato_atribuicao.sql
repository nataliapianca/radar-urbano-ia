-- =====================================================================
-- Migração 001 — guarda a atribuição do provedor de geocodificação
-- (campo localizacao.atribuicao da API, ex.: "© OpenStreetMap contributors").
-- Pode ser executada mais de uma vez sem erro.
-- =====================================================================
ALTER TABLE relato ADD COLUMN IF NOT EXISTS atribuicao varchar(300) NULL;
