-- Fiktivní ukázkové poptávky, ať administrace není prázdná. Spouštět ručně: npm run db:seed
INSERT INTO leads (id, created_at, product, status, channel, name, email, phone, space_type, problem_description, location_area, preferred_times, notes, satisfaction, bought_mininavrh)
VALUES
  ('00000000-0000-4000-8000-000000000001', now() - interval '9 days', 'konzultace', 'probehlo', 'fb', 'Jana Ukázková', 'jana@example.com', '+420 600 000 001', 'Byt', 'Malý obývák s kuchyňským koutem, nevíme, kam dát gauč a jídelní stůl.', 'Praha 5', 'Všední dny po 17:00', 'Skici předány, zájem o mininávrh.', 9, true),
  ('00000000-0000-4000-8000-000000000002', now() - interval '4 days', 'konzultace', 'domluveno', 'ig', 'Petr Testovací', 'petr@example.com', '+420 600 000 002', 'Rodinný dům', 'Chceme propojit kuchyň s obývacím pokojem, řešíme, zda jde zbourat příčku.', 'Beroun', 'Sobota dopoledne', 'Schůzka ve čtvrtek 16:00.', NULL, NULL),
  ('00000000-0000-4000-8000-000000000003', now() - interval '1 day', 'mininavrh', 'nova', 'direct', 'Eva Vzorová', 'eva@example.com', '+420 600 000 003', 'Jedna místnost', 'Dětský pokoj pro dvě děti, 11 m², potřebujeme dvě postele a pracovní místo.', 'Praha 4', 'Kdykoli kromě pondělí', NULL, NULL, NULL)
ON CONFLICT (id) DO NOTHING;
