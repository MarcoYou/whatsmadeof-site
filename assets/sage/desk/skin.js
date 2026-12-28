// One selection for the print and the rotating mesh. Identify the housing,
// top laminate or exposed front layer by stable part ID, not translated text.
// Separate exterior plates (e.g. ships) are tagged by the model itself.
const surfaces={
 'ai-storage':'L2-1','ai-server':'L3-1','automotive-pack':'L1-2','port-container':'L1-0 L1-2',
 'agro-combine':'L1-1','agro-pivot':'L1-0','agro-planter':'L1-1','agro-tractor':'L1-2',
 'ai-abf':'L1-1','ai-ald':'L1-0','ai-asic':'L1-0 L1-1','ai-baseboard':'L2-1',
 'ai-bbu':'L6-0 L7-0','ai-bump':'L1-1','ai-busway':'L5-0 L6-0','ai-cdu':'L7-0 L7-1 L7-2',
 'ai-chiller':'L4-3 L5-0','ai-cmp':'L1-1','ai-cold-plate':'L1-0','ai-cpo':'L1-1',
 'ai-cpu':'L2-1','ai-dac':'L0-0','ai-dgx-spark':'L8-0 L8-1 L8-2',
 'ai-dicing':'L0-2','ai-drmos':'L1-1 L1-2','ai-enterprise-ssd':'L6-0 L6-1','ai-etch':'L1-0',
 'ai-euv':'L2-0','ai-exchanger':'L1-0','ai-fan':'L1-0','ai-fiber':'L0-0',
 'ai-foil':'L1-1','ai-gaa':'L1-1','ai-genset':'L1-2','ai-gpu':'L1-0',
 'ai-harness':'L1-0','ai-inductor':'L1-2','ai-interposer':'L2-0','ai-laser':'L1-2',
 'ai-mac-studio':'L7-1','ai-manifold':'L1-0','ai-mlcc':'L4-0','ai-motherboard':'L1-0',
 'ai-nand':'L1-1','ai-nic':'L2-1','ai-optics':'L3-1','ai-pcb':'L5-0 L5-5',
 'ai-pcie':'L1-0','ai-pdu':'L0-0','ai-photonics':'L1-1','ai-probe':'L1-1',
 'ai-pump':'L1-1','ai-rack':'L3-1 L2-2','ai-resist':'L0-1','ai-shelf':'L1-0',
 'ai-silicon-capacitor':'L4-2','ai-socket':'L7-0 L8-2','ai-substrate':'L5-0',
 'ai-superchip':'L2-0 L2-1','ai-switch-asic':'L1-0','ai-switch-tray':'L0-0',
 'ai-tim':'L1-1','ai-tower':'L1-1','ai-transfer':'L1-1','ai-tray':'L2-0',
 'ai-underfill':'L1-1','ai-ups':'L0-0','ai-vrm':'L1-0','ai-wafer':'L1-1',
 'automotive-charger':'L0-0','automotive-motor':'L0-0','automotive-platform':'L1-1',
 'battery-coater':'L1-2','battery-formation':'L1-1','battery-lfp-ess':'L5-0 L5-1',
 'battery-lfp-pouch':'L6-3','battery-ncm-pouch':'L6-3','battery-stacker':'L1-1',
 'display-lcd':'L2-1','display-led':'L2-1','display-micro-led':'L2-1',
 'display-mini-led':'L3-1','display-oled-tandem':'L3-2','display-oled':'L2-2','display-qd-oled':'L2-2',
 'electrolyzer-aem':'L6-3','electrolyzer-alkaline':'L6-3','electrolyzer-pem':'L6-3','electrolyzer-solid-oxide':'L6-3',
 'electronics-camera':'L1-0 L1-1','electronics-mounter':'L1-1','electronics-phone':'L2-0 L2-1','electronics-processor':'L1-0',
 'fuel-cell-alkaline':'L7-2','fuel-cell-pem':'L7-2','fuel-cell-phosphoric-acid':'L2-6','fuel-cell-solid-oxide':'L6-2',
 'hydro-dynamo':'L6-0','hydro-gate':'L0-1','hydro-pipe':'L0-0','hydro-runner':'L0-1',
 'lng-invar':'L0-1','lng-no96':'L2-3','lng-regas':'L1-0','lng-sus304l':'L0-1',
 'lng-terminaltank':'L1-1','lng-unloader':'L1-1','marine-amp':'L0-0','marine-prop':'L1-1',
 'marine-rov':'L1-1','marine-subsea':'L1-1','medical-ct':'L0-0','medical-mri':'L0-0',
 'medical-probehead':'L1-1','medical-scan':'L1-0','port-agv':'L1-1','port-crane':'L1-0','port-propulsion':'L1-0',
 'power-gas-engine':'L7-0 L7-1 L7-2','power-gas-turbine':'L1-0 L6-0','power-genset-engine':'L2-0 L5-0',
 'power-gis':'L1-0 L7-0','power-hrsg':'L6-0','power-hvdc-cable':'L2-0','power-smr':'L0-4 L5-0',
 'power-steam-turbine':'L2-4','power-transformer-large':'L7-0','power-transformer-medium':'L6-0',
 'power-transformer-pad':'L8-0 L8-1','power-transformer-small':'L5-0',
 'rail-bogie':'L1-0','rail-converter':'L0-0','rail-pantograph':'L0-1','rail-train':'L1-0',
 'renewable-hydrogen-storage':'L1-1','renewable-perovskite':'L2-1','renewable-solar':'L2-1 L2-0',
 'renewable-tandem':'L3-0','renewable-turbine':'L5-4',
 'semiconductor-cleanroom':'L2-0 L2-1','semiconductor-cowos':'L5-0','semiconductor-ddr5-rdimm':'L6-0 L6-1 L6-2',
 'semiconductor-foup':'L1-0','semiconductor-glass-substrate':'L4-0','semiconductor-hbm':'L5-0','semiconductor-hbm4':'L5-0',
 'semiconductor-npu-card':'L5-3','semiconductor-nvme-ssd':'L5-0','semiconductor-oht':'L0-0','semiconductor-socamm':'L8-0 L8-1',
 'space-sat':'L1-1','space-scope':'L1-0','space-starlink':'L3-0 L3-1',
 'space-starship':'L1-0 L1-6 L2-0 L5-0 L6-0 L7-0 L8-0','space-wheel':'L0-0','space-wing':'L1-0'
}
export function shellKeys(slug,art){
 if(slug.startsWith('automotive-tesla-model-'))return new Set(art.exterior.map(r=>r[0]).filter(k=>k.startsWith('L8-')))
 if(surfaces[slug])return new Set(surfaces[slug].split(' '))
 if(art.exterior)return new Set()
 // A newly imported sheet without annotations uses its frontmost piece.
 return new Set([art.frames[1].at(-1)[0]])
}
