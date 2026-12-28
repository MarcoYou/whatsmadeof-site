PRAGMA foreign_keys=ON;
PRAGMA user_version=1;
CREATE TABLE category(code TEXT PRIMARY KEY, label TEXT NOT NULL UNIQUE);
CREATE TABLE drawing(slug TEXT PRIMARY KEY, title TEXT NOT NULL, sector TEXT NOT NULL, rationale TEXT NOT NULL);
CREATE TABLE membership(slug TEXT REFERENCES drawing, category TEXT REFERENCES category, is_primary INTEGER NOT NULL CHECK(is_primary IN (0,1)), PRIMARY KEY(slug,category));
CREATE UNIQUE INDEX primary_category ON membership(slug) WHERE is_primary=1;

-- Node IDs are local to a drawing. A structure reference never copies a
-- target's materials, suppliers, quantities or specifications into its source.
CREATE TABLE node(
 slug TEXT REFERENCES drawing, node_key TEXT NOT NULL, parent_key TEXT, label TEXT NOT NULL,
 kind TEXT NOT NULL CHECK(kind IN ('root','group','part','material','step')),
 PRIMARY KEY(slug,node_key), FOREIGN KEY(slug,parent_key) REFERENCES node(slug,node_key),
 CHECK((kind='root' AND node_key='root' AND parent_key IS NULL) OR
       (kind<>'root' AND node_key<>'root' AND parent_key IS NOT NULL AND parent_key<>node_key))
);
CREATE INDEX children ON node(slug,parent_key);
CREATE TABLE part_family(id TEXT PRIMARY KEY, label TEXT NOT NULL);
CREATE TABLE occurrence(
 slug TEXT NOT NULL, node_key TEXT NOT NULL, family_id TEXT REFERENCES part_family,
 PRIMARY KEY(slug,node_key,family_id), FOREIGN KEY(slug,node_key) REFERENCES node
);
CREATE INDEX by_family ON occurrence(family_id,slug);
CREATE TABLE material(id TEXT PRIMARY KEY, label TEXT NOT NULL);
CREATE TABLE composition(
 slug TEXT NOT NULL, node_key TEXT NOT NULL, material_id TEXT REFERENCES material,
 basis TEXT NOT NULL CHECK(basis IN ('page','direct','diagram','typical')), evidence TEXT NOT NULL,
 PRIMARY KEY(slug,node_key,material_id,basis), FOREIGN KEY(slug,node_key) REFERENCES node
);
CREATE INDEX by_material ON composition(material_id,slug);
CREATE TABLE reference(
 src TEXT NOT NULL, src_key TEXT NOT NULL, dst TEXT NOT NULL, dst_key TEXT NOT NULL,
 relation TEXT NOT NULL CHECK(relation IN ('detail','example','system','stage')), reason TEXT NOT NULL,
 PRIMARY KEY(src,src_key,dst,dst_key), FOREIGN KEY(src,src_key) REFERENCES node,
 FOREIGN KEY(dst,dst_key) REFERENCES node, CHECK(src<>dst OR src_key<>dst_key)
);
CREATE INDEX reverse_reference ON reference(dst,dst_key);
CREATE VIEW steps AS
 SELECT slug AS src,parent_key AS src_key,slug AS dst,node_key AS dst_key,'child' AS relation
 FROM node WHERE parent_key IS NOT NULL UNION ALL
 SELECT src,src_key,dst,dst_key,relation FROM reference;
CREATE VIEW shared_parts AS
 SELECT a.slug AS src,a.node_key AS src_key,b.slug AS dst,b.node_key AS dst_key,a.family_id
 FROM occurrence a JOIN occurrence b ON a.family_id=b.family_id AND a.slug<>b.slug;

-- node.label is the source caption. A count belongs to a drawing position,
-- never to its shared part family. Compound labels may count several things.
CREATE TABLE component_name(
 slug TEXT NOT NULL, node_key TEXT NOT NULL, name TEXT NOT NULL CHECK(length(name)>0),
 PRIMARY KEY(slug,node_key), FOREIGN KEY(slug,node_key) REFERENCES node
);
CREATE TABLE node_quantity(
 slug TEXT NOT NULL, node_key TEXT NOT NULL, subject TEXT NOT NULL DEFAULT '',
 value INTEGER NOT NULL CHECK(typeof(value)='integer' AND value>0),
 unit TEXT NOT NULL CHECK(length(unit)>0), PRIMARY KEY(slug,node_key,subject),
 FOREIGN KEY(slug,node_key) REFERENCES component_name
);
CREATE VIEW display_node AS
 SELECT n.slug,n.node_key,n.parent_key,coalesce(c.name,n.label) AS name,n.kind
 FROM node n LEFT JOIN component_name c USING(slug,node_key);
