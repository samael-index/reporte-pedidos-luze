alter table materiales add column if not exists es_cera boolean not null default false;
alter table materiales add column if not exists basico boolean not null default false;
alter table pedidos add column if not exists unidades integer not null default 0;
alter table pedidos add column if not exists otros_costos numeric not null default 0;

create table if not exists compras (
  id bigint generated always as identity primary key,
  material_id bigint not null references materiales,
  cantidad numeric not null check (cantidad > 0),
  costo_total numeric not null default 0,
  fecha date not null default current_date,
  nota text
);

create table if not exists gastos (
  id bigint generated always as identity primary key,
  pedido_id bigint not null references pedidos on delete cascade,
  nombre text not null,
  valor numeric not null check (valor >= 0),
  fecha date not null default current_date
);

alter table compras enable row level security;
alter table gastos enable row level security;

drop view if exists pedidos_calc;

do $$
begin
  if exists (select 1 from information_schema.columns where table_name = 'pedidos' and column_name = 'otros_costos') then
    insert into gastos (pedido_id, nombre, valor)
    select id, 'Otros costos', otros_costos from pedidos where otros_costos > 0;
  end if;
end $$;

alter table pedidos drop column if exists otros_costos;

update materiales set es_cera = true where nombre ilike '%cera%';

update materiales set basico = true, es_cera = true, unidad = 'g', costo_unitario = 22 where lower(nombre) = 'cera';
insert into materiales (nombre, unidad, costo_unitario, es_cera, basico)
select 'Cera', 'g', 22, true, true where not exists (select 1 from materiales where lower(nombre) = 'cera');

update materiales set basico = true, unidad = 'g', costo_unitario = 193 where lower(nombre) = 'esencia';
insert into materiales (nombre, unidad, costo_unitario, es_cera, basico)
select 'Esencia', 'g', 193, false, true where not exists (select 1 from materiales where lower(nombre) = 'esencia');

create view pedidos_calc with (security_invoker = on) as
select
  p.*,
  coalesce(c.costo, 0) as costo_materiales,
  coalesce(g.valor, 0) as gastos_extra,
  coalesce(c.costo, 0) + coalesce(g.valor, 0) as costo,
  p.total - coalesce(c.costo, 0) - coalesce(g.valor, 0) as ganancia,
  coalesce(c.cera, 0) as cera_usada,
  coalesce(a.abonado, 0) as abonado,
  p.total - coalesce(a.abonado, 0) as saldo
from pedidos p
left join (
  select
    pm.pedido_id,
    sum(pm.cantidad * m.costo_unitario) as costo,
    sum(case when m.es_cera then pm.cantidad else 0 end) as cera
  from pedido_materiales pm
  join materiales m on m.id = pm.material_id
  group by pm.pedido_id
) c on c.pedido_id = p.id
left join (
  select pedido_id, sum(valor) as valor from gastos group by pedido_id
) g on g.pedido_id = p.id
left join (
  select pedido_id, sum(valor) as abonado from abonos group by pedido_id
) a on a.pedido_id = p.id;

drop view if exists materiales_stock;

create view materiales_stock with (security_invoker = on) as
select
  m.*,
  coalesce(c.cantidad, 0) as comprado,
  coalesce(u.cantidad, 0) as usado,
  coalesce(c.cantidad, 0) - coalesce(u.cantidad, 0) as disponible
from materiales m
left join (select material_id, sum(cantidad) as cantidad from compras group by material_id) c on c.material_id = m.id
left join (select material_id, sum(cantidad) as cantidad from pedido_materiales group by material_id) u on u.material_id = m.id;
