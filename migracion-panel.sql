alter table materiales add column es_cera boolean not null default false;
alter table pedidos add column unidades integer not null default 0;
alter table pedidos add column otros_costos numeric not null default 0;

update materiales set es_cera = true where nombre ilike '%cera%';

create table compras (
  id bigint generated always as identity primary key,
  material_id bigint not null references materiales,
  cantidad numeric not null check (cantidad > 0),
  costo_total numeric not null default 0,
  fecha date not null default current_date,
  nota text
);

alter table compras enable row level security;

drop view pedidos_calc;

create view pedidos_calc with (security_invoker = on) as
select
  p.*,
  coalesce(c.costo, 0) as costo_materiales,
  coalesce(c.costo, 0) + p.otros_costos as costo,
  p.total - coalesce(c.costo, 0) - p.otros_costos as ganancia,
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
  select pedido_id, sum(valor) as abonado from abonos group by pedido_id
) a on a.pedido_id = p.id;

create view materiales_stock with (security_invoker = on) as
select
  m.*,
  coalesce(c.cantidad, 0) as comprado,
  coalesce(u.cantidad, 0) as usado,
  coalesce(c.cantidad, 0) - coalesce(u.cantidad, 0) as disponible
from materiales m
left join (select material_id, sum(cantidad) as cantidad from compras group by material_id) c on c.material_id = m.id
left join (select material_id, sum(cantidad) as cantidad from pedido_materiales group by material_id) u on u.material_id = m.id;
