-- Suppression du compte par son titulaire. Refusée tant qu'un abonnement Stripe court : il continuerait d'être débité.
create function public.supprimer_mon_compte() returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then return false; end if;
  if exists (select 1 from public.abonnements a where a.statut in ('active','trialing','past_due') and not a.resiliation_prevue
    and (a.user_id = auth.uid() or (a.user_id is null and lower(a.email) = lower(auth.jwt() ->> 'email')))) then return false; end if;
  delete from auth.users where id = auth.uid();
  return true;
end $$;
revoke execute on function public.supprimer_mon_compte() from public, anon;
grant execute on function public.supprimer_mon_compte() to authenticated, service_role;
