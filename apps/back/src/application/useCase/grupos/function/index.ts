import cron from 'node-cron'
import { makeGeraPresencaDiaJob } from '../factories/make-gera-presenca-dia-job.ts'
import { makeFecharPresencasPendentes } from '../factories/make-fechar-presencas-pendentes.ts'

const timezone = 'America/Sao_Paulo'

function dateInSaoPaulo(now: Date): { day: string; hour: number; minute: number } {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now)
  const part = (type: string) => parts.find((item) => item.type === type)?.value ?? ''

  return {
    day: `${part('year')}-${part('month')}-${part('day')}`,
    hour: Number(part('hour')),
    minute: Number(part('minute')),
  }
}

function scheduleDailyJob(name: string, scheduledHour: number, scheduledMinute: number, run: (day: Date) => Promise<void>) {
  let lastSuccessfulDay: string | undefined
  let running = false

  cron.schedule('* * * * *', async () => {
    const now = dateInSaoPaulo(new Date())
    const isDue = now.hour > scheduledHour || (now.hour === scheduledHour && now.minute >= scheduledMinute)
    if (!isDue || lastSuccessfulDay === now.day || running) return

    running = true
    const [year, month, day] = now.day.split('-').map(Number)
    const scheduledDate = new Date(Date.UTC(year, month - 1, day))

    try {
      await run(scheduledDate)
      lastSuccessfulDay = now.day
      console.log(`[CRON] ${name} executado com sucesso (${now.day})`)
    } catch (error) {
      console.error(`[CRON] Falha ao executar ${name}; haverá nova tentativa no próximo minuto`, error)
    } finally {
      running = false
    }
  }, { timezone })
}

export function registerJobs() {
  scheduleDailyJob('criação de presenças', 6, 30, async (data) => {
    await makeGeraPresencaDiaJob().execute(data)
  })
  scheduleDailyJob('fechamento de presenças', 17, 20, async (data) => {
    await makeFecharPresencasPendentes().execute(data)
  })

  console.log('[CRON] Jobs registrados; recuperação automática de horários perdidos ativada')
}
