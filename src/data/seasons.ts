/**
 * ICCT seasons — the single place to manage season information.
 *
 * Used by: Gallery (season tabs, photos, champions, highlights) and the
 * Home page Hall of Champions strip.
 *
 * To update a season:
 *   photos      add Cloudinary photo links (in display order). Leave empty until verified photos arrive.
 *   champion    winning team (team = church name, place = locality). Leave undefined if not verified.
 *   runnerUp    same shape as champion. Leave undefined if not verified.
 *   highlights  short verified facts, e.g. 'Final decided by a Super Over'. Leave [] if none.
 *   championsPhoto  optional photo of the winning team (Cloudinary link or '/champions/2017.jpg').
 *
 * Only add information that has been verified by the organising team.
 */

export type SeasonStatus = 'completed' | 'upcoming'

export interface TeamCredit {
  team: string
  place?: string
}

export interface SeasonInfo {
  season: number
  year: number
  edition: string
  status: SeasonStatus
  champion?: TeamCredit
  runnerUp?: TeamCredit
  championsPhoto?: string
  highlights: string[]
  photos: string[]
}

export const SEASONS: SeasonInfo[] = [
  {
    season: 1,
    year: 2017,
    edition: "ICCT '17",
    status: 'completed',
    champion: { team: 'CSI Christ Church', place: 'Trichy Road' },
    runnerUp: undefined,
    highlights: [],
    photos: [], // Season 1 photos — to be added once received
  },
  {
    season: 2,
    year: 2025,
    edition: "ICCT '25",
    status: 'completed',
    champion: { team: 'CSI All Saints Church', place: 'Pollachi' },
    championsPhoto: 'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798021012/DSC07232_odf9bp.webp',
    runnerUp: undefined,
    highlights: [],
    photos: [
      'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020318/FB_IMG_1764004272390_ksiatb.jpg',
      'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020317/FB_IMG_1764004341831_ubtq3o.jpg',
      'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020315/FB_IMG_1764004293412_tx84fc.jpg',
      'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020314/FB_IMG_1764004336507_pvbeqo.jpg',
      'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020313/FB_IMG_1764004283980_txz7s6.jpg',
      'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020312/FB_IMG_1764004280397_ndrpzn.jpg',
      'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020310/FB_IMG_1764004276157_nysi01.jpg',
      'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020309/FB_IMG_1764004286739_yv9rdn.jpg',
      'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020307/FB_IMG_1764004331596_zxifhb.jpg',
      'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020293/FB_IMG_1764004243428_growg7.jpg',
      'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020292/FB_IMG_1764004233758_cnnzwc.jpg',
      'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020291/FB_IMG_1764004314928_h4kqfm.jpg',
      'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020289/FB_IMG_1764004264240_pr4o5r.jpg',
      'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020287/FB_IMG_1764004253832_jsewnv.jpg',
      'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020286/FB_IMG_1764004260958_aeukxa.jpg',
      'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020284/FB_IMG_1764004269042_kmx6k3.jpg',
      'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020283/FB_IMG_1764004240140_qvwsp0.jpg',
      'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020281/FB_IMG_1764004251226_nlyah9.jpg',
      'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020280/FB_IMG_1764004317162_jrlgvx.jpg',
      'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020278/FB_IMG_1764004222732_xwqqha.jpg',
      'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020277/FB_IMG_1764004303457_gdatbg.jpg',
      'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020275/FB_IMG_1764004216534_pu7dvl.jpg',
      'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020273/FB_IMG_1764004229577_ujvkqp.jpg',
      'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020272/FB_IMG_1764004257657_wzxlw8.jpg',
      'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020271/FB_IMG_1764004225526_muddxu.jpg',
      'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020268/FB_IMG_1764004213900_rwfvjn.jpg',
      'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020267/FB_IMG_1764004209103_qjkeya.jpg',
      'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020266/FB_IMG_1764004308540_nxk2lh.jpg',
      'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020264/FB_IMG_1764004248243_hjzgdp.jpg',
      'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020263/FB_IMG_1764004327055_rtx4gq.jpg',
      'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020262/FB_IMG_1764004295841_ifrsyc.jpg',
      'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020260/FB_IMG_1764004305889_p46vnt.jpg',
      'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020258/FB_IMG_1764004301211_rxwg40.jpg',
      'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020257/FB_IMG_1764004236901_cm36de.jpg',
      'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020256/FB_IMG_1764004298138_wgz09k.jpg',
      'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020255/DSC07331-min_rg5hff.jpg',
      'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020253/DSC07329-min_vdi4ha.jpg',
      'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020253/DSC07330-min_guojzf.jpg',
      'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020252/DSC05673-min_ygo6km.jpg',
      'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020251/DSC05672-min_n4l4zi.jpg',
    ],
  },
  {
    season: 3,
    year: 2026,
    edition: "ICCT '26",
    status: 'completed',
    champion: { team: 'CSI Christ Church', place: 'TVS Nagar' },
    championsPhoto: 'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798021039/DSC00838_zczt2x.webp',
    runnerUp: undefined,
    highlights: [],
    photos: [
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798021072/DSC09997_nibwkp.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798021070/DSC09925_c78rew.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798021068/DSC09918_oc6pzq.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798021067/DSC09890_qu0uci.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798021065/DSC09887_vt40oz.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798021063/DSC09863_klrttf.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798021061/DSC09857_bqloss.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798021060/DSC09845_cwl1lx.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798021058/DSC09782_g2305o.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798021056/DSC09737_wtvsiy.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798021054/DSC09731_udaqsa.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798021053/DSC00971_ppld8f.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798021051/DSC00964_bqlyiz.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798021049/DSC00927_xoidyr.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798021047/DSC00907_jtzjf5.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798021046/DSC00904_ghnere.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798021044/DSC00897_izocfm.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798021042/DSC00893_ahkb34.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798021040/DSC00880_tnnfbn.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798021039/DSC00838_zczt2x.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798021037/DSC00777_scfild.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798021035/DSC00752_qcpaj3.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798021033/DSC00691_tn6fq1.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798021031/DSC00684_nfrecm.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798021030/DSC00636_xpuxki.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798021028/DSC00611_rmvhxd.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798021026/DSC00503_ewkh53.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798021025/DSC00480_kxbf4m.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798021023/DSC00281_c8qbjl.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798021021/DSC09921_ldmmfy.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798021019/DSC09870_aygylb.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798021018/DSC09813_nu7yp8.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798021016/DSC09784_h1lp1m.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798021014/DSC09735_ox3nzr.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798021011/DSC00968_xnc2xs.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798021009/DSC00965_get6ku.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798021007/DSC00920_zmz3xq.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798021006/DSC00910_sjydzp.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798021004/DSC00899_ofwcql.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798021002/DSC00888_iennh6.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020999/DSC00864_ivbaza.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020997/DSC00848_ysy2qb.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020998/DSC00857_bcoov3.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020919/DSC00832_vkl4kv.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020917/DSC00767_cjuxsz.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020915/DSC00682_p8151b.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020913/DSC00655_bdov1q.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020911/DSC00628_cljh59.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020910/DSC00618_lmwhnd.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020908/DSC00600_ljylaw.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020906/DSC00569_iyldya.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020904/DSC00541_awpbdl.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020902/DSC00534_bij9ua.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020901/DSC00486_avkjk5.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020899/DSC00470_mstns9.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020897/DSC00411_oykkul.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020895/DSC00366_yyakuj.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020894/DSC00360_bac7ej.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020892/DSC00345_pye6vj.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020890/DSC00340_oexpcu.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020888/DSC00334_l9kmko.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020887/DSC00319_fdreb5.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020885/DSC00316_hz2slh.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020883/DSC00285_xkakad.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020881/DSC00276_buwkmt.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020879/DSC00218_yfx1gj.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020878/DSC00214_t1ofvi.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020876/DSC00207_o2gmac.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020874/DSC00113_farmt0.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020873/DSC00109_p8gee1.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020871/DSC00104_dtwla4.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020869/DSC00077_jzu4fe.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020867/DSC00073_xt3fgg.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020866/DSC00059_zefysz.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020864/DSC00055_kj7cns.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020862/DSC00050_ymnii7.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020860/DSC00018_virzyu.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020860/DSC00012_wnge2n.webp',
  'https://res.cloudinary.com/dplaeuuqk/image/upload/v1798020859/DSC00004_en66cp.webp',
], 
  },
  {
    season: 4,
    year: 2027,
    edition: "ICCT '27",
    status: 'upcoming',
    highlights: [],
    photos: [],
  },
]

export const formatCredit = (c?: TeamCredit) => (c ? [c.team, c.place].filter(Boolean).join(', ') : '')
