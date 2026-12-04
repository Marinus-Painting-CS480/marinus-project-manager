// Made-up API answers for page tests. Never real customer data.

export const projectSummary = {
  draft: 1,
  waiting_for_estimate: 2,
  estimating: 1,
  proposal_sent: 1,
  approved: 1,
  cancelled: 1,
}

export const projectList = [
  {
    id: 3,
    title: 'Test Residence',
    customer_name: 'Test Customer',
    site_address: '1 Example St',
    project_type: 'interior',
    status: 'estimating',
    estimate_due_date: '2026-12-10',
    is_overdue: false,
    created_at: '2026-12-01T10:00:00Z',
  },
  {
    id: 2,
    title: 'Sample Office',
    customer_name: 'Sample Co',
    site_address: '2 Example Ave',
    project_type: 'exterior',
    status: 'waiting_for_estimate',
    estimate_due_date: '2026-11-20',
    is_overdue: true,
    created_at: '2026-11-20T10:00:00Z',
  },
  {
    id: 1,
    title: 'Draft Cottage',
    customer_name: 'Draft Customer',
    site_address: '',
    project_type: 'both',
    status: 'draft',
    estimate_due_date: null,
    is_overdue: false,
    created_at: '2026-11-01T10:00:00Z',
  },
]

export const projectDetail = {
  id: 3,
  customer: { id: 9, name: 'Test Customer', email: '', phone: '' },
  title: 'Test Residence',
  site_address: '1 Example St',
  project_type: 'interior',
  status: 'estimating',
  has_estimate: true,
}

export const estimate = {
  id: 5,
  project_id: 3,
  project_title: 'Test Residence',
  project_status: 'estimating',
  tier: { id: 1, name: 'Premium', description: 'Placeholder', version: 1 },
  labor_allocation_percent: '30.00',
  terms: '',
  items: [
    {
      id: 11,
      scope_item_id: 21,
      area_name: 'Living room',
      description: 'Walls and ceiling',
      unit_price: '850.00',
      quantity: '1.00',
      optional: false,
      estimated_material_cost: '0.00',
      line_total: '850.00',
    },
    {
      id: 12,
      scope_item_id: 22,
      area_name: 'Hallway',
      description: 'Trim',
      unit_price: '120.00',
      quantity: '2.00',
      optional: true,
      estimated_material_cost: '0.00',
      line_total: '240.00',
    },
  ],
  totals: {
    base_total: '850.00',
    optional_total: '240.00',
    contract_total: '850.00',
    estimated_labor: '255.00',
    estimated_material: '0.00',
    estimated_margin: '595.00',
  },
  proposals: [
    {
      id: 4,
      version: 1,
      status: 'sent',
      base_total: '850.00',
      expires_at: null,
      created_at: '2026-12-01T10:00:00Z',
      approval: null,
    },
  ],
}

const schedule = {
  start_date: '2026-12-14',
  arrival_time: null,
  estimated_working_days: 3,
  allowed_work_window: '8am–5pm',
  completion_deadline: null,
}

const projectRef = {
  id: 3,
  title: 'Test Residence',
  site_address: '1 Example St',
  project_type: 'interior',
  customer_name: 'Test Customer',
}

export const workOrderList = [
  {
    id: 41,
    status: 'scheduled',
    project: projectRef,
    schedule,
    crew: [{ name: 'Test Painter', is_person_in_charge: true }],
    warnings: [],
    contract_amount: '850.00',
  },
  {
    id: 40,
    status: 'completed',
    project: { ...projectRef, id: 2, title: 'Sample Office' },
    schedule: { ...schedule, start_date: null },
    crew: [],
    warnings: [],
    contract_amount: '500.00',
  },
]

export const workOrderDetail = {
  id: 41,
  status: 'scheduled',
  project: projectRef,
  important_instructions: 'Gate code is on the office sheet.',
  tier: { name: 'Premium', description: 'Placeholder' },
  scope: [
    {
      area: 'Living room',
      items: [
        {
          description: 'Walls and ceiling',
          prep: '',
          products: 'Test Paint',
          color: 'White',
          sheen: 'Eggshell',
          dimensions: '',
          unit: '',
          quantity: '1',
          optional: false,
        },
      ],
    },
  ],
  exclusions: [{ area: 'Garage', description: 'Floor' }],
  schedule,
  warnings: [],
  crew: [{ name: 'Test Painter', is_person_in_charge: true }],
  photos: [{ id: 7, area: 'Living room', caption: 'North wall', url: '/api/photos/7/file' }],
  change_notes: [],
  financials: null,
  assignments: null,
  my_assignment: null,
}

export const publicProposal = {
  version: 2,
  status: 'sent',
  expires_at: null,
  approval: null,
  snapshot: {
    version: 2,
    project: {
      title: 'Test Residence',
      site_address: '1 Example St',
      project_type: 'interior',
      customer_name: 'Test Customer',
    },
    tier: { name: 'Premium', description: 'Two coats of premium paint.', version: 1 },
    items: [
      {
        id: 11,
        area: 'Living room',
        description: 'Walls and ceiling',
        products: '',
        color: 'White',
        sheen: '',
        line_total: '850.00',
        optional: false,
      },
      {
        id: 12,
        area: 'Hallway',
        description: 'Trim',
        products: '',
        color: '',
        sheen: '',
        line_total: '240.00',
        optional: true,
      },
    ],
    exclusions: [{ area: 'Garage', description: 'Floor' }],
    terms: 'Payment due on completion.',
    base_total: '850.00',
    optional_total: '240.00',
  },
}
