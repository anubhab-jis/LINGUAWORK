import type { Industry, Scenario, VocabCard, IndustryId } from './types';

export const industries: Industry[] = [
  {
    id: 'construction',
    name: 'Construction',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCBXhbGd_jBRRoEIUfvPlTdnWsni769bJSOqdakyCooF9knqDXF6gfynpHZY6lPtpVNVc6V5cGzJC6DHiNnTLYqrov4rtSuqA5lNzkfwo68Bh-ddmNumrI-UIs3yMP5G_7pmKyennp0K8-5Y967wopSAcgpX8XMCKZkevb4Q7qeugZLpiKCXptrZj-QY4rc1R2l_1bezMtsXDAhII3LnmwMcHo4zMuH__QwV5nfd7gILG7NA1HN4hhGtg',
    accent: 'amber',
    accentHex: '#ffc35a',
    description: 'Your current pathway • 68% complete',
    freeUnlocked: true,
  },
  {
    id: 'healthcare',
    name: 'Healthcare',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuB_QZ0ZTd-A57zI3mU92qWtYX0AUKVRU5nWRTHBorpbz4jdleLGYvlu-L6tUv0l4vPDlIDEsik5middrZOD9M99JIVlmPOTL2-pOrmH4tTgveDQMvaIWUwWnUVETkKMk_knHm9QkpDy_KPd4Lh4-rX3_wMmjFs3Vfgyjeh29L-C2uZLSVoejuJEBrzA_K3WnW6AEk9wFBgvhZaT-A58_06J2Cs0rijm3XkxgZ38gIQ2QjLMMfxy8Aa4sA',
    accent: 'teal',
    accentHex: '#4fd4c2',
    description: 'Patient conversations and clinical vocabulary',
    freeUnlocked: true,
  },
  {
    id: 'tech',
    name: 'Tech',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCPngWK8HJoT8Lfnv0TLg1ELJvobXHikzU9J-ozim4Xgng8LsF4LpOp32WmA7VlXhdOZ-4Yf7v7oGmfGaQDgFDqwPPck9tjosrsZ-n69SlPQ13GYAmsLMoqrNBBxqRoVLNHf_0fa40ziZk61vwe1Q5AHpIm6X8BWwbRh9cLFO3D083EghDPLkSsquvwgQvtPLHZFcYzSSdd8FN4JWw1HSZGz4ob7UqcSqgQgersDrQ7H33M5BENkGH5Gg',
    accent: 'blue',
    accentHex: '#61a9ff',
    description: 'Standups, product, and technical communication',
    freeUnlocked: false,
  },
  {
    id: 'finance',
    name: 'Finance',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuC8ysbKnY4ILd-mmMcjy7O6K12CyvpFMrHnVM3MH4K8xhXl62YP9KR7tumaZGjJmKiZfbQTwEj4i6rNrY0QYhPNsd4nZqQcOe5cOcJ3-hZq_eOQCMAdtq9_qExZKSFmKx5K_nvhcS9AgAXXacJTZuBB0zTTu5yJ7ZPA_Jcca8ukmz98lA13RVFPP_m1ojj3F-xkks0hrKWLzle75z2P6HYuccyPuvGFp6kiKvrVQNodfL2ZhoNcf87JIg',
    accent: 'gold',
    accentHex: '#f5cb6a',
    description: 'Markets, meetings, and financial fluency',
    freeUnlocked: false,
  },
  {
    id: 'logistics',
    name: 'Logistics',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuDVld3relqmw6Ox43lswkTMqzQ9CZTwdDofxdj4u2VkbYhRl4C0Img8hsGMjrN7RqEP9_vYrN4JAfCNAdvXRoD0Pj-eL2SWvP3OVzqhwZ5L-CfvRWV56vPGfwhmKh6CJvu0r_hCzDfOHwza8j_cjxiwFdQ-kE5bYvAubhzVscALuYoubpLKwyHuYSOnMJT-mY66PCfQixvQTrcBVphhcjTLlI6uog-opTS_UF9-DGLxqqEZ16wrgOI3dQ',
    accent: 'cyan',
    accentHex: '#57d8ec',
    description: 'Routes, orders, and global operations',
    freeUnlocked: false,
  },
  {
    id: 'hospitality',
    name: 'Hospitality',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuD975kC2ODRfrVqY9oPmdTh4Tf3PkDil6rKBtPyN9-B29YH9JztoEf0VkCRWeznqL57FobtDTKfIAhDWdbIJ0SUGi7TGwNAhDQa2G8X0Rei-bc56NPfVuuGPGPOPfe8i-4vVWEmDaEApG7F0akrahKBH8gDAI875DrufmKQ9kKqy66a6FypXKNzx4gLnzQi8wOnluB9wkffcbjIe7CalqBUYXo1GLr2oKyZQ02OEdqPJYUOusNZygUD-w',
    accent: 'rose',
    accentHex: '#f4a4ad',
    description: 'Guest experience and service language',
    freeUnlocked: false,
  },
  {
    id: 'law',
    name: 'Law',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuANnh9Ub8U3kUiRcFySJLt8Zzj7n3BuZrvv6GGNI7gdv7TjrMkx5CnPGIqoA9W012A5hfk7xvaNFQLJ3bRjHolvwOVkaLXxgq_E8-1ihCvVfw0ecf-W0w_Aw-vPj6d0WQe8E400xSej6SW8ic35G8WErly8TW4qCgtp8uZR39eMci1sbCPeBZUNaAKc2xlavLEBjNPfW4O8S5UQxjkhAuzl4W5ThSd5qhl7eupJeQQPr7jlPUF877ZRMw',
    accent: 'steel',
    accentHex: '#9bb9d1',
    description: 'Legal terminology and persuasive speaking',
    freeUnlocked: false,
  },
];

export const scenarios: Scenario[] = [
  // Construction
  { id: 'const-safety', industryId: 'construction', title: 'Reporting a Safety Hazard', role: 'Site Supervisor', setting: 'On a construction site, near scaffolding', objective: 'Clearly report a safety hazard to your supervisor and request action.', prompt: 'You are a construction site supervisor named Mike. A worker approaches to report a hazard. Be firm but fair, ask follow-up questions, and only resolve when the worker communicates clearly.', locked: false },
  { id: 'const-tool', industryId: 'construction', title: 'Borrowing Tools from a Colleague', role: 'Coworker', setting: 'Break area on site', objective: 'Politely request to borrow a tool and confirm when you will return it.', prompt: 'You are a fellow construction worker named Carlos. A colleague asks to borrow a tool. Be friendly but practical; ask what it is for and when they will return it.', locked: false },
  { id: 'const-clock', industryId: 'construction', title: 'Clarifying Shift Times', role: 'Foreman', setting: 'Morning toolbox talk', objective: 'Ask for clarification about your shift schedule politely.', prompt: 'You are a foreman named Dave. A worker asks about shift times. Be helpful and check they understood by asking them to confirm.', locked: false },
  { id: 'const-injury', industryId: 'construction', title: 'Describing a Minor Injury', role: 'First Aid Officer', setting: 'Site first-aid station', objective: 'Describe a minor injury accurately and ask what to do next.', prompt: 'You are a first aid officer named Sarah. A worker describes a minor injury. Ask clear questions about symptoms and give instructions.', locked: true },

  // Healthcare
  { id: 'health-handover', industryId: 'healthcare', title: 'Patient Handover to a Nurse', role: 'Nurse', setting: 'Hospital ward corridor', objective: 'Give a clear, structured handover about a patient.', prompt: 'You are a nurse named Priya. A colleague gives you a patient handover. Ask clarifying questions about vital signs and next steps.', locked: false },
  { id: 'health-consent', industryId: 'healthcare', title: 'Explaining a Procedure to a Patient', role: 'Patient', setting: 'Bedside in a clinic', objective: 'Explain a simple medical procedure in plain language and check understanding.', prompt: 'You are an anxious patient named Mr. Lee. A healthcare worker explains a procedure. Ask worried questions and ask them to repeat anything unclear.', locked: false },
  { id: 'health-vitals', industryId: 'healthcare', title: 'Reporting Vital Signs', role: 'Senior Nurse', setting: 'Nurses station', objective: 'Report vital signs clearly and flag anything abnormal.', prompt: 'You are a senior nurse named Gloria. A junior reports vitals. Ask for the specific numbers and what they recommend.', locked: false },
  { id: 'health-comfort', industryId: 'healthcare', title: 'Comforting a Nervous Patient', role: 'Patient', setting: 'Pre-op waiting area', objective: 'Calm and reassure a nervous patient using warm, professional language.', prompt: 'You are a nervous patient named Mrs. Patel. A healthcare worker tries to comfort you. Respond with worry, then calm down if they do a good job.', locked: true },

  // Tech
  { id: 'tech-standup', industryId: 'tech', title: 'Daily Standup Update', role: 'Team Lead', setting: 'Morning video standup', objective: 'Give a concise standup update: what you did, what you will do, blockers.', prompt: 'You are a tech team lead named Alex. A developer gives their standup. Ask about blockers and priorities.', locked: false },
  { id: 'tech-bug', industryId: 'tech', title: 'Reporting a Bug to QA', role: 'QA Engineer', setting: 'Slack/Teams channel', objective: 'Describe a bug clearly with steps to reproduce.', prompt: 'You are a QA engineer named Jordan. A developer reports a bug. Ask for reproduction steps and expected vs actual behavior.', locked: false },
  { id: 'tech-est', industryId: 'tech', title: 'Estimating a Task in Planning', role: 'Product Manager', setting: 'Sprint planning meeting', objective: 'Give a task estimate and explain your reasoning.', prompt: 'You are a product manager named Sam. An engineer estimates a task. Push back gently on scope and ask for assumptions.', locked: true },

  // Finance
  { id: 'fin-client', industryId: 'finance', title: 'Explaining a Fee to a Client', role: 'Client', setting: 'Phone call with a client', objective: 'Explain a fee clearly and handle an objection.', prompt: 'You are a client named Mr. Brown. An advisor explains a fee. Ask why it is so high and whether it can be waived.', locked: false },
  { id: 'fin-market', industryId: 'finance', title: 'Summarizing Market Movement', role: 'Manager', setting: 'Morning team huddle', objective: 'Summarize market movements in clear, confident language.', prompt: 'You are a manager named Diane. An analyst summarizes the market. Ask what it means for clients.', locked: false },
  { id: 'fin-kyc', industryId: 'finance', title: 'Collecting KYC Information', role: 'Customer', setting: 'Onboarding call', objective: 'Ask a new customer for KYC documents politely and clearly.', prompt: 'You are a new customer named Ms. Garcia. An advisor asks for KYC documents. Be hesitant about privacy and ask why each is needed.', locked: true },

  // Logistics
  { id: 'log-delay', industryId: 'logistics', title: 'Reporting a Shipment Delay', role: 'Dispatcher', setting: 'Warehouse office', objective: 'Report a delay and propose a solution.', prompt: 'You are a dispatcher named Omar. A driver reports a delay. Ask for the new ETA and the cause.', locked: false },
  { id: 'log-load', industryId: 'logistics', title: 'Confirming a Load with a Driver', role: 'Driver', setting: 'Loading dock', objective: 'Confirm load details and route with a driver clearly.', prompt: 'You are a driver named Wei. A clerk confirms your load. Ask questions about weight limits and delivery windows.', locked: false },
  { id: 'log-customs', industryId: 'logistics', title: 'Explaining a Customs Hold', role: 'Customer', setting: 'Phone call', objective: 'Explain a customs hold to a customer and set expectations.', prompt: 'You are an anxious customer named Mr. Singh. A logistics agent explains a customs hold. Ask how long it will take and what it costs.', locked: true },

  // Hospitality
  { id: 'hos-greet', industryId: 'hospitality', title: 'Greeting and Seating Guests', role: 'Guest', setting: 'Restaurant entrance', objective: 'Welcome guests warmly and manage a wait.', prompt: 'You are a guest named Mrs. Kim. A host greets you. Ask for a table and mention you have a booking.', locked: false },
  { id: 'hos-allergy', industryId: 'hospitality', title: 'Handling an Allergy Request', role: 'Customer', setting: 'Table service', objective: 'Reassure a customer about an allergy and confirm with the kitchen.', prompt: 'You are a customer with a nut allergy named Mr. Chen. A server takes your order. Ask nervously whether the dish is safe.', locked: false },
  { id: 'hos-complaint', industryId: 'hospitality', title: 'Responding to a Complaint', role: 'Manager', setting: 'Front desk', objective: 'Apologize professionally and offer a solution.', prompt: 'You are a hotel manager named Robert. A guest complains about a room. Be professional; accept the complaint and ask for specifics.', locked: true },

  // Law
  { id: 'law-intake', industryId: 'law', title: 'Client Intake Interview', role: 'Client', setting: 'Law office consultation room', objective: 'Ask a new client clear intake questions.', prompt: 'You are a new client named Ms. Lopez. A paralegal asks intake questions. Be a bit nervous and ask whether the information is confidential.', locked: false },
  { id: 'law-explain', industryId: 'law', title: 'Explaining a Legal Term Simply', role: 'Client', setting: 'Follow-up call', objective: 'Explain a legal term in plain English to a client.', prompt: 'You are a client named Mr. Park. A legal assistant explains a term. Ask follow-up questions until it is clear.', locked: false },
  { id: 'law-filing', industryId: 'law', title: 'Confirming a Filing Deadline', role: 'Supervising Attorney', setting: 'Law firm hallway', objective: 'Confirm a deadline with your supervising attorney clearly.', prompt: 'You are a supervising attorney named Ms. Nguyen. A paralegal confirms a deadline. Ask what could go wrong and what backup is needed.', locked: true },
];

const baseVocab: Record<IndustryId, VocabCard[]> = {
  construction: [
    { id: 'c1', term: 'PPE', definition: 'Personal Protective Equipment — gear worn to minimize injury risk.', example: 'You must wear full PPE before entering the site.', pronunciation: 'P-P-E' },
    { id: 'c2', term: 'Toolbox talk', definition: 'A short daily safety briefing before work begins.', example: 'We will cover scaffold safety in the toolbox talk.', pronunciation: 'TOOL-box talk' },
    { id: 'c3', term: 'Hazard', definition: 'Anything that could cause harm or injury.', example: 'That loose cable is a trip hazard.', pronunciation: 'HAZ-erd' },
    { id: 'c4', term: 'Scaffolding', definition: 'A temporary metal framework used to support workers and materials.', example: 'The scaffolding is inspected every morning.', pronunciation: 'SKAF-old-ing' },
    { id: 'c5', term: 'Shift', definition: 'A scheduled period of work.', example: 'My shift starts at seven and ends at three.', pronunciation: 'SHIFT' },
    { id: 'c6', term: 'Foreman', definition: 'The worker in charge of a crew on site.', example: 'Ask the foreman if you are not sure about the task.', pronunciation: 'FOR-man' },
  ],
  healthcare: [
    { id: 'h1', term: 'Vital signs', definition: 'Basic body measurements: temperature, pulse, breathing, blood pressure.', example: 'I need to check your vital signs before the doctor sees you.', pronunciation: 'VYE-tul signs' },
    { id: 'h2', term: 'Handover', definition: 'Passing responsibility for a patient to the next staff member.', example: 'During handover I will summarize each patient.', pronunciation: 'HAND-oh-ver' },
    { id: 'h3', term: 'Consent', definition: 'Permission given by a patient after understanding a procedure.', example: 'We need written consent before starting the treatment.', pronunciation: 'con-SENT' },
    { id: 'h4', term: 'Discharge', definition: 'Formally releasing a patient from care.', example: 'The doctor plans to discharge you tomorrow morning.', pronunciation: 'DIS-charj' },
    { id: 'h5', term: 'Ward', definition: 'A section of a hospital with beds for patients.', example: 'She was moved to the recovery ward.', pronunciation: 'WORD' },
    { id: 'h6', term: 'Symptom', definition: 'A sign of illness noticed by the patient.', example: 'Describe your symptoms to the nurse.', pronunciation: 'SIMP-tum' },
  ],
  tech: [
    { id: 't1', term: 'Blocker', definition: 'An issue preventing progress on a task.', example: 'My blocker is waiting for the design review.', pronunciation: 'BLOK-er' },
    { id: 't2', term: 'Standup', definition: 'A short daily meeting to share progress and blockers.', example: 'I will give my update in standup.', pronunciation: 'STAND-up' },
    { id: 't3', term: 'Deploy', definition: 'Pushing code changes to a live environment.', example: 'We plan to deploy the fix tonight.', pronunciation: 'dee-PLOY' },
    { id: 't4', term: 'Estimate', definition: 'A rough guess of how long a task will take.', example: 'My estimate for this feature is two days.', pronunciation: 'ES-tuh-mate' },
    { id: 't5', term: 'PR', definition: 'Pull Request — a proposed set of code changes for review.', example: 'Please review my PR before we merge.', pronunciation: 'P-R' },
    { id: 't6', term: 'Bug', definition: 'An error or flaw in code that causes wrong behavior.', example: 'I found a bug in the login flow.', pronunciation: 'BUG' },
  ],
  finance: [
    { id: 'f1', term: 'Fee', definition: 'A charge for a service provided.', example: 'There is a small fee for early withdrawal.', pronunciation: 'FEE' },
    { id: 'f2', term: 'KYC', definition: 'Know Your Customer — checks to verify a client identity.', example: 'We need to complete KYC before opening your account.', pronunciation: 'K-Y-C' },
    { id: 'f3', term: 'Portfolio', definition: 'A collection of a client investments.', example: 'Your portfolio is diversified across stocks and bonds.', pronunciation: 'PORT-fo-lee-oh' },
    { id: 'f4', term: 'Volatility', definition: 'How quickly and widely prices move.', example: 'Market volatility has increased this week.', pronunciation: 'vol-uh-TIL-ih-tee' },
    { id: 'f5', term: 'Statement', definition: 'A record of account activity over a period.', example: 'Your monthly statement is available online.', pronunciation: 'STATE-ment' },
    { id: 'f6', term: 'Waive', definition: 'To choose not to apply a charge or rule.', example: 'I can waive the fee this one time.', pronunciation: 'WAYV' },
  ],
  logistics: [
    { id: 'l1', term: 'ETA', definition: 'Estimated Time of Arrival.', example: 'The new ETA for the truck is four p.m.', pronunciation: 'E-T-A' },
    { id: 'l2', term: 'Shipment', definition: 'A load of goods being transported.', example: 'The shipment left the warehouse this morning.', pronunciation: 'SHIP-ment' },
    { id: 'l3', term: 'Customs hold', definition: 'A delay while authorities check a shipment.', example: 'The container is on a customs hold for inspection.', pronunciation: 'CUS-tums hold' },
    { id: 'l4', term: 'Loading dock', definition: 'The area where trucks are loaded and unloaded.', example: 'Meet me at loading dock number three.', pronunciation: 'LOAD-ing dock' },
    { id: 'l5', term: 'Dispatcher', definition: 'The person who assigns and routes shipments.', example: 'The dispatcher will send you the route details.', pronunciation: 'dis-PATCH-er' },
    { id: 'l6', term: 'Waybill', definition: 'A document that travels with a shipment describing it.', example: 'Check the waybill for the correct delivery address.', pronunciation: 'WAY-bill' },
  ],
  hospitality: [
    { id: 'ho1', term: 'Reservation', definition: 'An arrangement to hold a table or room.', example: 'I have a reservation under the name Kim.', pronunciation: 'rez-er-VAY-shun' },
    { id: 'ho2', term: 'Allergy', definition: 'A harmful immune reaction to certain foods.', example: 'Please tell the kitchen about my nut allergy.', pronunciation: 'AL-er-jee' },
    { id: 'ho3', term: 'Complimentary', definition: 'Provided free of charge.', example: 'Breakfast is complimentary for hotel guests.', pronunciation: 'com-pluh-MEN-tuh-ree' },
    { id: 'ho4', term: 'Housekeeping', definition: 'The team that cleans rooms and public areas.', example: 'Housekeeping will refresh your towels shortly.', pronunciation: 'HOUSE-keeping' },
    { id: 'ho5', term: 'Check-in', definition: 'The process of registering arrival at a hotel.', example: 'Check-in is at three p.m.', pronunciation: 'CHEK-in' },
    { id: 'ho6', term: 'Specials', definition: 'Dishes available on a particular day, often not on the menu.', example: 'Would you like to hear today specials?', pronunciation: 'SPE-shuls' },
  ],
  law: [
    { id: 'law1', term: 'Affidavit', definition: 'A written statement confirmed by oath, used as evidence.', example: 'You will need to sign an affidavit.', pronunciation: 'af-uh-DAY-vit' },
    { id: 'law2', term: 'Confidential', definition: 'Meant to be kept private and not shared.', example: 'Everything you tell me is confidential.', pronunciation: 'con-fi-DEN-chul' },
    { id: 'law3', term: 'Filing', definition: 'Officially submitting a document to a court or agency.', example: 'The filing deadline is Friday at five.', pronunciation: 'FYL-ing' },
    { id: 'law4', term: 'Deadline', definition: 'The last time by which something must be done.', example: 'We cannot miss this filing deadline.', pronunciation: 'DED-line' },
    { id: 'law5', term: 'Intake', definition: 'The first meeting where a firm gathers client information.', example: 'During intake we will review your case.', pronunciation: 'IN-take' },
    { id: 'law6', term: 'Retainer', definition: 'A fee paid in advance to secure a lawyer services.', example: 'We require a retainer before opening the file.', pronunciation: 'ree-TAY-ner' },
  ],
};

export const vocabDecks: Record<IndustryId, VocabCard[]> = baseVocab;

export function getIndustry(id: string): Industry | undefined {
  return industries.find((i) => i.id === id);
}

export function getScenariosForIndustry(id: IndustryId): Scenario[] {
  return scenarios.filter((s) => s.industryId === id);
}

export function getScenario(id: string): Scenario | undefined {
  return scenarios.find((s) => s.id === id);
}

export function getIndustryProgress(id: IndustryId, progress: { scenarios: Record<string, number> }): number {
  const list = getScenariosForIndustry(id);
  if (list.length === 0) return 0;
  const total = list.reduce((sum, s) => sum + (progress.scenarios[s.id] ?? 0), 0);
  return Math.round(total / list.length);
}
