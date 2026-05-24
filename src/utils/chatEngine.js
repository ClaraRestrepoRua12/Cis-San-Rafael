import chatbotData from '../data/chatbotData.json'
import { normalizeText, tokenize } from './normalizeText.js'

const DOCTOR_KEYWORDS = [
  'medico',
  'medica',
  'doctor',
  'doctora',
  'dr',
  'dra',
  'consultorio',
  'ubicacion',
  'donde esta',
  'donde se encuentra',
  'encuentra',
]

const MEDICATION_KEYWORDS = [
  'medicamento',
  'medicamentos',
  'farmacia',
  'reclamar',
  'reclamo',
  'retirar',
  'retiro',
  'donde reclamo',
  'donde retiro',
]

const STOP_WORDS = new Set([
  'el',
  'la',
  'los',
  'las',
  'un',
  'una',
  'de',
  'del',
  'en',
  'y',
  'a',
  'que',
  'donde',
  'esta',
  'está',
  'se',
  'encuentra',
  'reclamo',
  'reclamar',
  'retiro',
  'retirar',
  'medico',
  'medica',
  'doctor',
  'doctora',
  'dr',
  'dra',
  'consultorio',
  'ubicacion',
  'farmacia',
  'medicamento',
  'medicamentos',
  'tienen',
  'disponibles',
  'cuales',
  'cual',
  'hay',
  'por',
  'favor',
  'necesito',
  'busco',
  'buscar',
  'informacion',
  'sobre',
  'mi',
  'con',
])

function detectIntent(normalizedMessage) {
  const isMedicationQuery = MEDICATION_KEYWORDS.some((keyword) =>
    normalizedMessage.includes(keyword),
  )

  const isDoctorQuery = DOCTOR_KEYWORDS.some((keyword) =>
    normalizedMessage.includes(keyword),
  )

  if (isMedicationQuery && !isDoctorQuery) return 'medication'
  if (isDoctorQuery && !isMedicationQuery) return 'doctor'

  if (isMedicationQuery && isDoctorQuery) {
  return normalizedMessage.includes('reclamo') ||
      normalizedMessage.includes('reclamar') ||
      normalizedMessage.includes('farmacia') ||
      normalizedMessage.includes('medicamento')
      ? 'medication'
      : 'doctor'
  }

  return 'unknown'
}

function extractSearchTerms(message) {
  const tokens = tokenize(message)
  return tokens.filter((token) => !STOP_WORDS.has(token))
}

function getDoctorTitle(nombre) {
  const normalizedName = normalizeText(nombre)
  const femaleNames = ['maria', 'ana', 'laura', 'carmen', 'lucia', 'patricia']
  const firstName = normalizedName.split(' ')[0]
  return femaleNames.includes(firstName) ? 'doctora' : 'doctor'
}

function formatDoctorResponse(doctor) {
  const title = getDoctorTitle(doctor.nombre)
  return `El ${title} ${doctor.nombre} (${doctor.especialidad}) se encuentra en la ${doctor.torre}, Piso ${doctor.piso}, Consultorio ${doctor.consultorio}.`
}

function formatMedicationResponse(medication) {
  const displayName = medication.alias?.[0] ?? medication.nombre
  const article = displayName.endsWith('a') ? 'La' : 'El'
  const pisoLabel = medication.piso === 0 ? 'Planta Baja' : `Piso ${medication.piso}`
  return `${article} ${displayName} se reclama en la ${medication.farmacia}, ${pisoLabel}.`
}

function getMedicationSearchTerms(medication) {
  const terms = [medication.nombre, ...(medication.alias ?? [])]
  return terms.map((term) => normalizeText(term))
}

function searchDoctors(searchTerms) {
  if (searchTerms.length === 0) return []

  return chatbotData.medicos.filter((doctor) => {
    const doctorTokens = tokenize(doctor.nombre)
    return searchTerms.every((term) =>
      doctorTokens.some((token) => token.includes(term) || term.includes(token)),
    )
  })
}

function searchMedications(searchTerms) {
  if (searchTerms.length === 0) return []

  const query = searchTerms.join(' ')

  return chatbotData.medicamentos.filter((medication) => {
    const terms = getMedicationSearchTerms(medication)
    return terms.some(
      (term) =>
        term.includes(query) ||
        query.includes(term) ||
        searchTerms.some(
          (searchTerm) =>
            term.includes(searchTerm) || searchTerm.includes(term),
        ),
    )
  })
}

function handleDoctorQuery(message) {
  const searchTerms = extractSearchTerms(message)
  const matches = searchDoctors(searchTerms)

  if (searchTerms.length === 0) {
    return chatbotData.respuestas.sinNombreMedico
  }

  if (matches.length === 0) {
    return chatbotData.respuestas.medicoNoEncontrado
  }

  if (matches.length === 1) {
    return formatDoctorResponse(matches[0])
  }

  const list = matches
    .map(
      (doctor) =>
        `• ${doctor.nombre} (${doctor.especialidad}) — ${doctor.torre}, Piso ${doctor.piso}, Consultorio ${doctor.consultorio}`,
    )
    .join('\n')

  return `Encontré ${matches.length} médicos con ese nombre:\n${list}`
}

function handleMedicationQuery(message) {
  const searchTerms = extractSearchTerms(message)
  const matches = searchMedications(searchTerms)

  if (searchTerms.length === 0) {
    return chatbotData.respuestas.sinNombreMedicamento
  }

  if (matches.length === 0) {
    return chatbotData.respuestas.medicamentoNoEncontrado
  }

  if (matches.length === 1) {
    return formatMedicationResponse(matches[0])
  }

  const list = matches
    .map((medication) => {
      const pisoLabel =
        medication.piso === 0 ? 'Planta Baja' : `Piso ${medication.piso}`
      return `• ${medication.nombre} — ${medication.farmacia}, ${pisoLabel}`
    })
    .join('\n')

  return `Encontré ${matches.length} medicamentos relacionados:\n${list}`
}

export function processMessage(message) {
  const normalizedMessage = normalizeText(message)

  if (!normalizedMessage) {
    return chatbotData.respuestas.noEntendido
  }

  const intent = detectIntent(normalizedMessage)

  switch (intent) {
    case 'doctor':
      return handleDoctorQuery(message)
    case 'medication':
      return handleMedicationQuery(message)
    default:
      return chatbotData.respuestas.noEntendido
  }
}

export function getWelcomeMessage() {
  return chatbotData.clinica.mensajeBienvenida
}

export function getQuickActions() {
  return chatbotData.accionesRapidas
}

export function getClinicInfo() {
  return chatbotData.clinica
}
