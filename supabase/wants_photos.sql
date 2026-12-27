-- ============================================================================
--  Wants CardMarket dont l'annonce a des photos : page mobile privee /wants.
--  Alimentee par le PC (scripts wants_vers_supabase.py), lue par le site.
--  statut : nouveau -> vu / ignore / contacte (modifie depuis le telephone).
-- ============================================================================
create schema if not exists cardmarket;

create table if not exists cardmarket.wants_photos (
  id                    bigserial primary key,
  cle                   text unique not null,          -- vendeur|produit normalise
  vendeur               text not null,
  carte                 text not null,
  prix                  numeric(12,2),
  lien_annonce          text,
  lien_boutique_vendeur text,
  lien_message_vendeur  text,
  message               text,
  prioritaire           boolean not null default false,
  deja_vue              boolean not null default false, -- vendeur deja contacte avant
  statut                text not null default 'nouveau'
                        check (statut in ('nouveau','vu','ignore','contacte')),
  source                text,
  created_at            timestamptz not null default now(),
  statut_at             timestamptz
);

create index if not exists idx_wants_photos_tri
  on cardmarket.wants_photos (statut, prioritaire desc, deja_vue, prix desc);

alter table cardmarket.wants_photos enable row level security;
-- Aucune policy : acces uniquement via la cle service_role (cote serveur).
grant usage on schema cardmarket to service_role;
grant all on cardmarket.wants_photos to service_role;
grant usage, select on sequence cardmarket.wants_photos_id_seq to service_role;
