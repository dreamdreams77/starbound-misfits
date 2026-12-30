// Where each chapter starts for the Auditor's view and the automated playthroughs: who is there, at what level,
// and what has already happened. Each entry adds to everything before it. `until` is the flag that ends the stretch.
const list = s => s.trim().split(/\s+/);
export const STRETCHES = [
  { id: 'ch1', label: '1: The Redacted Briefcase', area: 'undercroft', party: list('sirius capella algol'), level: 3, until: 'mira_safe',
    flags: list('tut_combat con_started trig_t_start van_open got_return lockdown met_capella depot_clear bench_tut algol_joined trig_t_fom trig_t_mirfak trig_t_algol trig_t_mira mira_fled') },
  { id: 'ch2', label: '2: Penumbra', area: 'penumbra_market', party: list('sirius capella algol'), level: 7, until: 'engine_done',
    flags: list('gienah_done mira_safe winter_seen omega_open zuben_done'), evidence: list('ev_roster ev_order12') },
  { id: 'ch3', label: '3: Kiln', area: 'kiln_yard', party: list('sirius capella algol'), level: 10, until: 'rigel_done',
    flags: list('p_arrived met_vela e_gallery e_under sector_penumbra_market_lift lift_lit hosp_seen adhara_won engine_done clearing_done') },
  { id: 'ch4', label: '4: Old Light', area: 'meridian_observatory', party: list('sirius capella algol mirfak'), level: 12, until: 'scope_aimed',
    flags: list('k_arrived mirfak_joined alcyone_done rigel_done act2') },
  { id: 'ch5', label: '5: The Coalsack Wood', area: 'coalsack_wood', party: list('sirius capella algol mirfak eta'), level: 14, until: 'w_pruners_done',
    flags: list('o_arrived o_office_cleared mp_arrived mp_fight_done scope_aimed o_back met_eta eta_joined'), evidence: list('ev_redaction ev_preamble') },
  { id: 'ch6', label: '6: The Deleted Library', area: 'deleted_library', party: list('sirius capella algol mirfak eta gomeisa'), level: 15, until: 'l_polaris_done',
    flags: list('w_arrived w_pruners_done w_pruned gomeisa_joined'), evidence: list('ev_pup') },
  { id: 'ch7', label: '7: Retrograde', area: 'retrograde_saltmarch', party: list('sirius capella algol mirfak antares eta gomeisa'), level: 17, until: 'r_chosen',
    flags: list('l_arrived l_catalogued l_polaris_done antares_joined'), evidence: list('ev_draft') },
  { id: 'ch8', label: '8: The Pleiades Resort', area: 'pleiades_resort', party: list('sirius capella algol antares eta gomeisa'), level: 19, until: 'pl_maia_done',
    flags: list('r_arrived r_keeper_done r_knows r_chosen saltmarch_restored left_mirfak'), evidence: list('ev_ledger_s') },
  { id: 'ch9', label: '9: The Still City', area: 'still_city', party: list('sirius capella algol antares eta gomeisa'), level: 21, until: 'st_achernar_done',
    flags: list('pl_arrived pl_maia_done act3'), evidence: list('ev_reports') },
  { id: 'ch10', label: '10: The Consolidation', area: 'compiling_hall', party: list('sirius capella algol antares eta gomeisa'), level: 25, until: 'cm_polaris_done',
    flags: list('st_arrived met_mizar_still st_r st_c st_s st_pass sector_still_city_court_door st_achernar_done'), evidence: list('ev_index ev_minutes') },
];

// The far end of Chapter 1 sends you all over the station for papers. Asked to be quick about it, go here, in this order.
export const ERRANDS = [
  { if: 'flag:winter_seen & !ev:ev_roster', in: 'concourse_winter', ids: ['schamali_y'] },
  { if: 'ev:ev_roster & !era:concourse.counterweight', in: 'concourse_winter', ids: ['brake'] },
  { if: 'ev:ev_roster & !ev:ev_order12', in: 'concourse', ids: ['order12', 'lift'] },
  { if: 'ev:ev_order12 & !ev:ev_register', in: 'concourse', ids: ['lift_top', 'zaurak'] },
  { if: 'ev:ev_register & !flag:omega_open', in: 'concourse', ids: ['schamali'] },
  { if: 'flag:omega_open & !flag:p_arrived', in: 'omega', ids: [] },
];

// What the story turns on, place by place: the automated player tries these before it stops to chat.
export const ROUTE = new Set(list(`mira_cr vela liftlamp penumbra_hospice chapel_door clearing_door orders collateral freight
  nashira chits lumen_gate kiln_furnace lever kiln_depot eta oldlight sadachbia redaction_order oldlight_p issuing_ledger
  plaque_pup gomeisa pruner_chief library_line catalogue oldlight_l polaris_y blotter oldlight_d antares_l pending
  ledger_s mizar_s compile_door dock polaris_c`));

// How the Chronometer puzzles want to be left. The pressure board and the astronomers tell a player the same thing.
export const SETTINGS = { valve1: 'aged', valve2: 'now', valve3: 'aged', refractor_p: 'aged', dc_r: 'aged', dc_c: 'aged', dc_s: 'aged' };

// Put the game at the start of a stretch. Everything goes through the ledger, as it would in play.
export async function begin(G, id) {
  const { S } = G.dbg, { prep } = await import('./simbot.js');
  const at = STRETCHES.findIndex(s => s.id === id), here = STRETCHES[at];
  S.reset(0);
  for (const s of STRETCHES.slice(0, at + 1)) {
    for (const f of s.flags) S.setFlag(f, true, 'audit');
    for (const e of s.evidence || []) S.addEvidence(e, 'audit');
  }
  for (const s of STRETCHES.slice(0, at)) S.setFlag('visited_' + s.area, true, 'audit');
  for (const p of here.party) S.do({ t: 'party', add: p }, 'audit');
  prep({ party: here.party.slice(0, 4), level: here.level, items: { tea: 5, salts: 2 } });
  G.dbg.enter(here.area, 'start');
  return here;
}
