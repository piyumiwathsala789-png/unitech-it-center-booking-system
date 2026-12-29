// ==========================================
// UNIVERSITY OF VAVUNIYA IT CENTRE DATA
// ==========================================

export const IT_CENTRE = {
  name: 'University of Vavuniya IT Centre',
  code: 'LAB-B',
  floor: 'University of Vavuniya',
  category: 'Desktop Computers',
  totalPCs: 50,
};


// ==========================================
// IT CENTRE OPENING HOURS
// ==========================================


export const CENTER_HOURS = [
  { day: 'Monday', hours: '07:30 AM – 08:00 PM' },
  { day: 'Tuesday', hours: '07:30 AM – 08:00 PM' },
  { day: 'Wednesday', hours: '07:30 AM – 08:00 PM' },
  { day: 'Thursday', hours: '07:30 AM – 08:00 PM' },
  { day: 'Friday', hours: '07:30 AM – 08:00 PM' },
  { day: 'Saturday', hours: 'CLOSED' },
  { day: 'Sunday', hours: 'CLOSED' },
];

// ==========================================
// PC RESOURCES - 50 COMPUTERS
// ==========================================

export const PC_RESOURCES = Array.from(
  { length: 50 },
  (_, index) => {
    const number = String(index + 1).padStart(2, '0');

    return {
      code: `PC-B${number}`,
      label: `PC-${number}`,

      resourceType: 'pc',
      zoneCode: 'LAB-B',
      tier: 'standard-pc',

      status: 'available',

      specs: {
        cpu: 'Intel Core i7',
        ram: '32 GB',
        gpu: 'Integrated Graphics',
        storage: '1 TB SSD',
        display: 'Desktop Monitor',
      },

      software: [
        'VS Code',
        'Node.js',
        'MongoDB Compass',
        'IntelliJ IDEA',
        'Python',
        'Git',
      ],

      features: [
        'Individual Computer Seat',
        'Internet Access',
      ],
    };
  }
);


// ==========================================
// PC AVAILABILITY STATUS
// ==========================================

export const PC_STATUS = {
  AVAILABLE: 'available',
  OCCUPIED: 'occupied',
  MAINTENANCE: 'maintenance',
};


// ==========================================
// GET PC BY CODE
// ==========================================

export const getPCByCode = (code) => {
  return (
    PC_RESOURCES.find((pc) => pc.code === code) || null
  );
};


// ==========================================
// GET PC LABEL
// ==========================================

export const getPCLabel = (code) => {
  const pc = getPCByCode(code);

  return pc ? pc.label : code;
};


// ==========================================
// TOTAL PC COUNT
// ==========================================

export const TOTAL_PC_COUNT = PC_RESOURCES.length;