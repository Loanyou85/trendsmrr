-- Stripe date ses événements à la seconde. À égalité, un état « incomplet » n'écrase jamais un état plus avancé :
-- sinon un client qui vient de payer pourrait rester bloqué.
create or replace function public.stripe_abonnement(
  p_id text, p_client text, p_statut text, p_intervalle text, p_nb integer,
  p_fin timestamptz, p_resiliation boolean, p_evenement timestamptz) returns void
language sql security definer set search_path = '' as $$
  insert into public.abonnements as a
    (id, client_stripe, statut, intervalle, nb_intervalles, fin_periode, resiliation_prevue, evenement_le)
  values (p_id, p_client, p_statut, p_intervalle, p_nb, p_fin, p_resiliation, p_evenement)
  on conflict (id) do update set
    client_stripe = excluded.client_stripe, statut = excluded.statut, intervalle = excluded.intervalle,
    nb_intervalles = excluded.nb_intervalles, fin_periode = excluded.fin_periode,
    resiliation_prevue = excluded.resiliation_prevue, evenement_le = excluded.evenement_le
  where a.evenement_le is null or a.evenement_le < excluded.evenement_le
    or (a.evenement_le = excluded.evenement_le and excluded.statut <> 'incomplete');
$$;
