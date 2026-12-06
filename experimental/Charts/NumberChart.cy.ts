import NumberChart from './NumberChart.vue'

const title = () => cy.get('.number-chart-content > :first-child')
const value = () => cy.get('.number-chart-content > :nth-child(2)')
const delta = () => cy.get('.number-chart-content > :nth-child(3)')

describe('legacy NumberChart direction', () => {
  afterEach(() => {
    document.documentElement.dir = ''
  })

  it('aligns the title and metric to RTL reading direction', () => {
    document.documentElement.dir = 'rtl'

    cy.mount(NumberChart, {
      props: {
        config: {
          title: 'درآمد',
          value: 1200,
          suffix: 'ریال',
          delta: 12,
        },
      },
    })

    title().should('have.css', 'align-self', 'flex-start')
    title().should('have.css', 'text-align', 'start')
    value().should('have.css', 'align-self', 'flex-end')
    value().should('have.css', 'text-align', 'end')
    delta().should('have.css', 'align-self', 'flex-end')
    delta().should('have.css', 'text-align', 'end')
  })

  it('leaves the legacy English LTR layout unchanged', () => {
    document.documentElement.dir = 'ltr'

    cy.mount(NumberChart, {
      props: {
        config: { title: 'Revenue', value: 1200, suffix: 'USD', delta: 12 },
      },
    })

    title().should('have.css', 'align-self', 'auto')
    value().should('have.css', 'align-self', 'auto')
    delta().should('have.css', 'align-self', 'auto')
  })
})

describe('locale-aware NumberChart suffixes', () => {
  afterEach(() => {
    document.documentElement.lang = ''
  })

  it('uses the Persian percent sign without changing the numeric value', () => {
    document.documentElement.lang = 'fa-IR'

    cy.mount(NumberChart, {
      props: {
        config: {
          title: 'درصد تحقق SLA',
          value: 0,
          suffix: '%',
          delta: 1,
          deltaSuffix: '%',
        },
      },
    })

    value().should('have.text', '0٪')
    delta().should('contain.text', '1٪')
  })

  it('keeps the English percent sign in English locale', () => {
    document.documentElement.lang = 'en-US'

    cy.mount(NumberChart, {
      props: {
        config: {
          title: 'SLA Fulfilled',
          value: 0,
          suffix: '%',
          delta: 1,
          deltaSuffix: '%',
        },
      },
    })

    value().should('have.text', '0%')
    delta().should('contain.text', '1%')
  })
})
