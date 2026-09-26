// Official websites of the bodies that conduct each exam, so candidates can check the current
// notification. Only list domains that are the body's own site; leave an exam out if unsure.

const UPSC = 'https://upsc.gov.in';
const SSC = 'https://ssc.gov.in';
const KERALA_PSC = 'https://www.keralapsc.gov.in';
const SBI_CAREERS = 'https://sbi.co.in/web/careers';
const RBI_CAREERS = 'https://opportunities.rbi.org.in';

export const OFFICIAL_SITES: Record<string, string> = {
  upsc: UPSC,
  'upsc-nda': UPSC,
  'upsc-capf': UPSC,
  'ssc-cgl': SSC,
  'ssc-chsl': SSC,
  'ssc-gd': SSC,
  'ssc-mts': SSC,
  'ssc-steno': SSC,
  'ssc-selection-post': SSC,
  'police-delhi-constable': SSC,
  'neet-ug': 'https://neet.nta.nic.in',
  'jee-main': 'https://jeemain.nta.nic.in',
  'ugc-net': 'https://ugcnet.nta.ac.in',
  'neet-pg': 'https://natboard.edu.in',
  ctet: 'https://ctet.nic.in',
  ibps: 'https://www.ibps.in',
  'india-post-gds': 'https://indiapostgdsonline.gov.in',
  'agniveer-army': 'https://joinindianarmy.nic.in',
  'indian-navy-agniveer': 'https://www.joinindiannavy.gov.in',
  afcat: 'https://afcat.cdac.in',
  icg: 'https://joinindiancoastguard.cdac.in',
  crpf: 'https://crpf.gov.in',
  nptel: 'https://nptel.ac.in',
  'sbi-clerk': SBI_CAREERS,
  'sbi-po': SBI_CAREERS,
  'sbi-cbo': SBI_CAREERS,
  'rbi-grade-b': RBI_CAREERS,
  'rbi-assistant': RBI_CAREERS,
  wbcs: 'https://wbpsc.gov.in',
  opsc: 'https://opsc.gov.in',
  apsc: 'https://apsc.nic.in',
  mppsc: 'https://mppsc.mp.gov.in',
  jpsc: 'https://jpsc.gov.in',
  'mpsc-maharashtra': 'https://mpsc.gov.in',
  tnpsc: 'https://tnpsc.gov.in',
  'kpsc-kerala': KERALA_PSC,
  'kerala-kas': KERALA_PSC,
  uppsc: 'https://uppsc.up.nic.in',
  upsssc: 'https://upsssc.gov.in',
  gpsc: 'https://gpsc.gujarat.gov.in',
  rpsc: 'https://rpsc.rajasthan.gov.in',
  hpsc: 'https://hpsc.gov.in',
  bpsc: 'https://bpsc.bihar.gov.in',
  cgpsc: 'https://psc.cg.gov.in',
  ukpsc: 'https://psc.uk.gov.in',
  hppsc: 'https://hppsc.hp.gov.in',
  jkpsc: 'https://jkpsc.nic.in',
  jkssb: 'https://jkssb.nic.in',
  dsssb: 'https://dsssb.delhi.gov.in',
  'police-up': 'https://uppbpb.gov.in',
  'police-tn': 'https://www.tnusrb.tn.gov.in',
  'police-wb': 'https://prb.wb.gov.in',
  'police-kerala': KERALA_PSC,
  djs: 'https://delhihighcourt.nic.in',
};

export function getOfficialSite(examId: string): string | undefined {
  return OFFICIAL_SITES[examId];
}
