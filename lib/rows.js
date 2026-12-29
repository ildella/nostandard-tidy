const {ruleNames, severityRank, deadRuleKeys, archRuleKeys, stylingRuleKeys} = require('./catalogs')

const ruleName = (key) => ruleNames[key] ?? key.replace(/-/g, ' ')

const sum = (values) => values.reduce((total, value) => total + value, 0)

const findingsOf = (doc) => doc.findings ?? []

const findingRow = (finding) => ({
  key: finding.rule ?? 'unknown',
  severity: finding.severity ?? finding.details?.effective_severity ?? 'error',
})

const rowsFromRules = (doc, rules) => {
  const allowed = new Set(rules)
  return findingsOf(doc).filter((finding) => allowed.has(finding.rule)).map(findingRow)
}

const healthRows = (doc) => findingsOf(doc).map(findingRow)

const stylingRows = (doc) =>
  rowsFromRules(doc, stylingRuleKeys).concat(
    findingsOf(doc)
      .filter((finding) => finding.rule?.startsWith('css-') && !stylingRuleKeys.includes(finding.rule))
      .map(findingRow),
  )

const countErrors = (rows) => rows.filter((row) => row.severity === 'error').length

const groupsOf = (rows) => {
  const groups = new Map()
  for (const row of rows) {
    const rules = groups.get(row.severity) ?? new Map()
    rules.set(row.key, (rules.get(row.key) ?? 0) + 1)
    groups.set(row.severity, rules)
  }
  return [...groups.entries()]
    .sort(([left], [right]) =>
      (severityRank[left] ?? 9) - (severityRank[right] ?? 9) || left.localeCompare(right))
    .map(([severity, rules]) => ({
      severity,
      total: sum([...rules.values()]),
      rules: [...rules.entries()]
        .map(([key, count]) => ({key, count}))
        .sort((left, right) => right.count - left.count || ruleName(left.key).localeCompare(ruleName(right.key))),
    }))
}

const groupLines = (rows) =>
  groupsOf(rows).flatMap((group) => [
    `  ${group.severity} (${group.total})`,
    ...group.rules.map((rule) => `    ${rule.count} ${ruleName(rule.key)}`),
  ])

const outcomeFailures = (doc) => Object.entries(doc.gate_outcomes)
  .filter(([, outcome]) => outcome.enforced === true && outcome.status === 'fail')
  .map(([key]) => key)

const unattributedRuns = (runs) => runs
  .filter((run) => run.status !== 0 && outcomeFailures(run.doc).length === 0)
  .map((run) => run.name)

const knownOutcomes = [
  'error-severity-findings',
  'stale-baseline',
  'duplication-threshold',
  'duplication-findings',
  'health-findings',
]

const outcomeSummary = (failedOutcomes, unattributed) => {
  const unknown = failedOutcomes.filter((key) => !knownOutcomes.includes(key))
  if (unknown.length === 0 && unattributed.length === 0) return undefined
  if (unknown.length === 0) return 'unattributed — fail'
  return `${[...unknown, ...unattributed].join(' · ')} — fail`
}

const rowsFor = (category, doc) =>
  category === 'dead-code'
    ? rowsFromRules(doc, deadRuleKeys)
    : category === 'architecture'
      ? rowsFromRules(doc, archRuleKeys)
      : category === 'styling'
        ? stylingRows(doc)
        : healthRows(doc)

const round1 = (value) => Math.round(value * 10) / 10

const line = (label, value) => `  ${label.padEnd(14)}${value}`

const categoryLine = (label, value) => `  ${label.padEnd(18)}${value}`

const docsOf = (runs) => Object.fromEntries(runs.map(({name, doc}) => [name, doc]))

const blockingCounts = ({deadCode, health, architecture, styling}) => ({
  deadError: countErrors(rowsFromRules(deadCode, deadRuleKeys)),
  archError: countErrors(rowsFromRules(architecture, archRuleKeys)),
  stylingError: countErrors(stylingRows(styling)),
  healthError: countErrors(healthRows(health)),
})

module.exports = {
  sum,
  rowsFromRules,
  healthRows,
  stylingRows,
  countErrors,
  groupsOf,
  groupLines,
  outcomeFailures,
  unattributedRuns,
  outcomeSummary,
  rowsFor,
  round1,
  line,
  categoryLine,
  docsOf,
  blockingCounts,
}
