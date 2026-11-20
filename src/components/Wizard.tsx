import type { ReactNode } from 'react'
import type { WillOptions } from '../packs/schema'
import { getPack } from '../packs'

interface Props {
  options: WillOptions
  onChange: (next: WillOptions) => void
}

function Field({
  label,
  cite,
  tip,
  children,
}: {
  label: string
  cite?: string
  tip?: string
  children: ReactNode
}) {
  return (
    <label className="field">
      <span className="field-label">
        {label}
        {cite ? <code className="cite">{cite}</code> : null}
      </span>
      {tip ? <span className="field-tip">{tip}</span> : null}
      {children}
    </label>
  )
}

export function Wizard({ options, onChange }: Props) {
  const pack = getPack(options.packId)
  const lawyer = options.uiMode === 'lawyer'
  const set = <K extends keyof WillOptions>(key: K, value: WillOptions[K]) =>
    onChange({ ...options, [key]: value })

  const tip = (key: string) =>
    options.uiMode === 'consumer' ? pack.explanations[key] : undefined

  return (
    <div className="wizard">
      <section className="module" id="matter" aria-label="Matter and jurisdiction">
        <h2>1. Matter / jurisdiction</h2>
        {tip('matter') ? <p className="explain">{tip('matter')}</p> : null}
        <div className="grid-2">
          <Field label="Draft framework" cite={lawyer ? pack.cites.execution : undefined}>
            <select
              value={options.packId}
              onChange={(e) => onChange({ ...options, packId: e.target.value as WillOptions['packId'], includeSelfProvingAffidavit: e.target.value === 'us-dc' ? false : options.includeSelfProvingAffidavit })}
            >
              <option value="us-upc-core">General will</option>
              <option value="us-va">Virginia · state-specific</option>
              <option value="us-dc">Washington, D.C. · district-specific</option>
            </select>
          </Field>
          <Field label="Domicile state / district">
            <input value={options.domicileState} onChange={(e) => set('domicileState', e.target.value)} />
          </Field>
          <Field label="Testator full legal name">
            <input value={options.testatorFullName} onChange={(e) => set('testatorFullName', e.target.value)} />
          </Field>
          <Field label="City">
            <input value={options.testatorCity} onChange={(e) => set('testatorCity', e.target.value)} />
          </Field>
          <Field label="Domicile county / city">
            <input value={options.testatorCounty} onChange={(e) => set('testatorCounty', e.target.value)} />
          </Field>
          <Field label="Execution date (optional)">
            <input type="date" value={options.executionDate} onChange={(e) => set('executionDate', e.target.value)} />
          </Field>
        </div>
        <label className="check">
          <input
            type="checkbox"
            checked={options.revokePriorWills}
            onChange={(e) => set('revokePriorWills', e.target.checked)}
          />
          Revoke prior wills and codicils
        </label>
      </section>

      <section className="module" id="family" aria-label="Family">
        <h2>2. Family map</h2>
        {tip('family') ? <p className="explain">{tip('family')}</p> : null}
        <label className="check">
          <input
            type="checkbox"
            checked={options.hasSpouse}
            onChange={(e) => set('hasSpouse', e.target.checked)}
          />
          Name a spouse or partner in this draft
        </label>
        {options.hasSpouse ? (
          <>
            <label className="check">
              <input
                type="checkbox"
                checked={options.partnerIsLegalSpouse}
                onChange={(e) => set('partnerIsLegalSpouse', e.target.checked)}
              />
              Named person is a legal spouse (unchecked = partner beneficiary, not a marriage assertion)
            </label>
            <Field label={options.partnerIsLegalSpouse ? 'Spouse name' : 'Partner name'}>
              <input value={options.spouseName} onChange={(e) => set('spouseName', e.target.value)} />
            </Field>
          </>
        ) : null}
        <Field label="Children (one name per line)">
          <textarea
            rows={3}
            value={options.children.map((c) => c.name).join('\n')}
            onChange={(e) =>
              set(
                'children',
                e.target.value
                  .split('\n')
                  .map((n) => n.trim())
                  .filter(Boolean)
                  .map((name) => ({ name })),
              )
            }
          />
        </Field>
        <label className="check">
          <input
            type="checkbox"
            checked={options.defineChildrenIncludeAdopted}
            onChange={(e) => set('defineChildrenIncludeAdopted', e.target.checked)}
          />
          Define children to include adopted
        </label>
        <label className="check">
          <input
            type="checkbox"
            checked={options.includeAfterBornLanguage}
            onChange={(e) => set('includeAfterBornLanguage', e.target.checked)}
          />
          After-born / after-adopted language
        </label>
      </section>

      <section className="module" id="fiduciaries" aria-label="Fiduciaries and guardians">
        <h2>3. Fiduciaries</h2>
        {tip('fiduciaries') ? <p className="explain">{tip('fiduciaries')}</p> : null}
        <div className="grid-2">
          <Field label="Executor" cite={lawyer ? 'fiduciary' : undefined}>
            <input value={options.executorName} onChange={(e) => set('executorName', e.target.value)} />
          </Field>
          <Field label="Alternate executor">
            <input value={options.alternateExecutorName} onChange={(e) => set('alternateExecutorName', e.target.value)} />
          </Field>
        </div>
        <label className="check">
          <input type="checkbox" checked={options.waiveBond} onChange={(e) => set('waiveBond', e.target.checked)} />
          Waive surety bond
        </label>
        <label className="check">
          <input
            type="checkbox"
            checked={options.hasMinorChildren}
            onChange={(e) => set('hasMinorChildren', e.target.checked)}
          />
          Nominate guardian for minor children
        </label>
        {options.hasMinorChildren ? (
          <>
            <div className="grid-2">
              <Field label="Guardian of the person">
                <input value={options.guardianOfPersonName} onChange={(e) => set('guardianOfPersonName', e.target.value)} />
              </Field>
              <Field label="Alternate guardian">
                <input value={options.alternateGuardianName} onChange={(e) => set('alternateGuardianName', e.target.value)} />
              </Field>
            </div>
            <Field label="Property path for minors" tip="Person ≠ money">
              <select
                value={options.propertyPath}
                onChange={(e) => set('propertyPath', e.target.value as WillOptions['propertyPath'])}
              >
                <option value="none">None specified (required choice)</option>
                <option value="utma">{options.packId === 'us-dc' ? 'D.C. UTMA custodian (to age 21 by will)' : 'UTMA custodian'}</option>
                <option value="conservator">{options.packId === 'us-dc' ? 'Guardian of the estate (court)' : 'Conservator (court)'}</option>
                <option value="trust">Separate trust (attorney must complete — not supported here)</option>
              </select>
            </Field>
            {options.propertyPath !== 'none' ? (
              <Field label={options.packId === 'us-dc' ? 'Trustee / custodian / guardian of the estate name' : 'Trustee / custodian / conservator name'}>
                <input value={options.propertyFiduciaryName} onChange={(e) => set('propertyFiduciaryName', e.target.value)} />
              </Field>
            ) : null}
          </>
        ) : null}
      </section>

      <section className="module" id="gifts" aria-label="Gifts and residue">
        <h2>4. Gifts &amp; residue</h2>
        {tip('gifts') ? <p className="explain">{tip('gifts')}</p> : null}
        <Field label="Specific gifts (description | beneficiary — one per line)">
          <textarea
            rows={4}
            placeholder="My gold watch | Alex Rivera"
            value={options.specificGifts.map((g) => `${g.description} | ${g.beneficiary}`).join('\n')}
            onChange={(e) => {
              const gifts = e.target.value
                .split('\n')
                .map((line) => line.trim())
                .filter(Boolean)
                .map((line, i) => {
                  const [description, beneficiary] = line.split('|').map((s) => s.trim())
                  return {
                    id: options.specificGifts[i]?.id ?? `g-${i}`,
                    description: description || '',
                    beneficiary: beneficiary || '',
                  }
                })
              set('specificGifts', gifts)
            }}
          />
        </Field>
        <label className="check">
          <input
            type="checkbox"
            checked={options.includeDigitalAssetsNote}
            onChange={(e) => set('includeDigitalAssetsNote', e.target.checked)}
          />
          Digital assets authorization
        </label>
        {options.includeDigitalAssetsNote ? (
          <label className="check">
            <input
              type="checkbox"
              checked={options.consentToDigitalContentDisclosure ?? false}
              onChange={(e) => set('consentToDigitalContentDisclosure', e.target.checked)}
            />
            Expressly consent to disclosure of message content to my executor (emails/messages; online account directions may override)
          </label>
        ) : null}
        <label className="check">
          <input
            type="checkbox"
            checked={options.includePetCare}
            onChange={(e) => set('includePetCare', e.target.checked)}
          />
          Pet care clause
        </label>
        {options.includePetCare ? (
          <Field label="Pet care text">
            <textarea rows={2} value={options.petCareText} onChange={(e) => set('petCareText', e.target.value)} />
          </Field>
        ) : null}
        <Field label="Residue mode">
          <select
            value={options.residueMode}
            onChange={(e) => set('residueMode', e.target.value as WillOptions['residueMode'])}
          >
            <option value="spouse_then_children">Spouse, then children</option>
            <option value="children_equal">Children equal</option>
            <option value="named_percent">Named percentages</option>
            <option value="charity">Charity</option>
          </select>
        </Field>
        {options.residueMode === 'named_percent' ? (
          <Field label="Named residue (Name | percent — one per line)">
            <textarea
              rows={3}
              value={options.residueNamed.map((r) => `${r.name} | ${r.percent}`).join('\n')}
              onChange={(e) =>
                set(
                  'residueNamed',
                  e.target.value
                    .split('\n')
                    .map((l) => l.trim())
                    .filter(Boolean)
                    .map((l) => {
                      const [name, pct] = l.split('|').map((s) => s.trim())
                      return { name: name || '', percent: Number(pct) || 0 }
                    }),
                )
              }
            />
          </Field>
        ) : null}
        {options.residueMode === 'charity' ? (
          <Field label="Charity name">
            <input value={options.residueCharityName} onChange={(e) => set('residueCharityName', e.target.value)} />
          </Field>
        ) : null}
      </section>

      <section className="module" id="contingency" aria-label="Survivorship and backup beneficiaries">
        <h2>5. Contingency</h2>
        <p className="explain">Name a final backup if the residue gifts fail. Leaving both backup fields blank keeps an unresolved intestacy warning. Family gifts can reach future minors even when your current children are adults.</p>
        {tip('contingency') ? <p className="explain">{tip('contingency')}</p> : null}
        <div className="grid-2">
          <Field label="Survivorship days">
            <input
              type="number"
              min={0}
              value={options.simultaneousDeathDays}
              onChange={(e) => set('simultaneousDeathDays', Number(e.target.value) || 0)}
            />
          </Field>
          <Field label="Alternate residue taker">
            <input value={options.alternateResidueName} onChange={(e) => set('alternateResidueName', e.target.value)} />
          </Field>
          <Field label="Charity fallback">
            <input value={options.charityFallbackName} onChange={(e) => set('charityFallbackName', e.target.value)} />
          </Field>
        </div>
      </section>

      <section className="module" id="contest" aria-label="Contest and intentional omissions">
        <h2>6. Contest / hygiene</h2>
        {tip('contest') ? <p className="explain">{tip('contest')}</p> : null}
        <label className="check">
          <input
            type="checkbox"
            checked={options.includeNoContest}
            onChange={(e) => set('includeNoContest', e.target.checked)}
          />
          No-contest clause
        </label>
        {options.includeNoContest ? (
          <>
            <label className="check">
              <input
                type="checkbox"
                checked={options.noContestNominalGift}
                onChange={(e) => set('noContestNominalGift', e.target.checked)}
              />
              Include nominal gift so clause has teeth
            </label>
            {options.noContestNominalGift ? (
              <>
                <Field label="Nominal gift recipient (required — named person only)">
                  <input
                    value={options.noContestNominalRecipient}
                    onChange={(e) => set('noContestNominalRecipient', e.target.value)}
                    placeholder="Full legal name"
                  />
                </Field>
                <Field label="Nominal gift amount (USD)">
                  <input
                    type="number"
                    min={0}
                    value={options.nominalGiftAmount}
                    onChange={(e) => set('nominalGiftAmount', Number(e.target.value) || 0)}
                  />
                </Field>
              </>
            ) : null}
          </>
        ) : null}
        <Field label="Express omission / disinheritance reasons">
          <textarea
            rows={3}
            value={options.expressOmissionReasons}
            onChange={(e) => set('expressOmissionReasons', e.target.value)}
          />
        </Field>
        <label className="check">
          <input
            type="checkbox"
            checked={options.includeRadicalDepartureRecital}
            onChange={(e) => set('includeRadicalDepartureRecital', e.target.checked)}
          />
          Radical-departure recital
        </label>
      </section>

      <section className="module" id="closing" aria-label="Closing formalities">
        <h2>7. Closing formalities</h2>
        {tip('closing') ? <p className="explain">{tip('closing')}</p> : null}
        {lawyer ? (
          <p className="cite-block">
            Execution: <code>{pack.cites.execution}</code>
            <br />
            Probate proof: <code>{pack.cites.selfProving}</code>
            {pack.attestationRequiredByStatute
              ? ' · Witness attestation required by statute'
              : ' · Attestation not required by statute (still included)'}
          </p>
        ) : null}
        <Field label="Witness count">
          <select
            value={options.witnessCount}
            onChange={(e) => set('witnessCount', Number(e.target.value) as 2 | 3)}
          >
            <option value={2}>2 (statutory floor)</option>
            <option value={3}>{options.packId === 'us-dc' ? '3 (additional witness; § 18-104 still applies)' : '3 (contest / interested-witness hedge)'}</option>
          </select>
        </Field>
        <label className="check">
          <input
            type="checkbox"
            checked={options.interestedWitnessWarning}
            onChange={(e) => set('interestedWitnessWarning', e.target.checked)}
          />
          Interested-witness practice note
        </label>
        <label className="check">
          <input
            type="checkbox"
            checked={options.includeSelfProvingAffidavit}
            disabled={options.packId === 'us-dc' && !options.includeSelfProvingAffidavit}
            onChange={(e) => set('includeSelfProvingAffidavit', e.target.checked)}
          />
          {options.packId === 'us-dc' ? 'Paper packet: witness attestation and probate proof (§§ 20-312, 20-324)' : 'Include statutory self-proving affidavit'}
        </label>
      </section>

      <section className="module" id="planning" aria-label="Additional drafting and asset inventory">
        <h2>8. Additional drafting &amp; planning</h2>
        <div className="grid-2">
          <Field label="Unsecured debts and administration expenses">
            <select value={options.debtsPolicy ?? 'omit'} onChange={(e) => set('debtsPolicy', e.target.value as WillOptions['debtsPolicy'])}>
              <option value="omit">Omit an instruction</option>
              <option value="residue">Pay from probate residue</option>
            </select>
          </Field>
          <Field label="Mortgages and secured debts">
            <select value={options.mortgagePolicy ?? 'omit'} onChange={(e) => set('mortgagePolicy', e.target.value as WillOptions['mortgagePolicy'])}>
              <option value="omit">Omit an instruction</option>
              <option value="subject_to">Recipient takes property subject to debt</option>
              <option value="discharge">Discharge from probate residue if funds permit</option>
            </select>
          </Field>
        </div>
        <Field label="Remaining tangible personal property" tip="Household goods and personal effects not already specifically given">
          <select value={options.personalPropertyPlan ?? 'omit'} onChange={(e) => set('personalPropertyPlan', e.target.value as WillOptions['personalPropertyPlan'])}>
            <option value="omit">Omit a separate instruction</option>
            <option value="residue">Include in residue</option>
            <option value="named">Give to a named recipient, then residue if the gift fails</option>
          </select>
        </Field>
        {options.personalPropertyPlan === 'named' ? (
          <Field label="Tangible personal property recipient">
            <input value={options.personalPropertyRecipient ?? ''} onChange={(e) => set('personalPropertyRecipient', e.target.value)} />
          </Field>
        ) : null}
        <Field label="Funeral and disposition wishes (optional)">
          <textarea rows={3} value={options.funeralWishes ?? ''} onChange={(e) => set('funeralWishes', e.target.value)} />
        </Field>
        <label className="check">
          <input type="checkbox" checked={options.includeAdministrationPowers ?? false} onChange={(e) => set('includeAdministrationPowers', e.target.checked)} />
          Include executor powers to collect, retain or sell, settle claims, hire advisers, and distribute estate assets
        </label>
        <h3>Custom articles</h3>
        {(options.customClauses ?? []).map((clause, index) => (
          <div key={clause.id}>
            <Field label={`Custom article ${index + 1} title`}>
              <input value={clause.title} onChange={(e) => set('customClauses', (options.customClauses ?? []).map((row) => row.id === clause.id ? { ...row, title: e.target.value } : row))} />
            </Field>
            <Field label={`Custom article ${index + 1} text`}>
              <textarea rows={4} value={clause.text} onChange={(e) => set('customClauses', (options.customClauses ?? []).map((row) => row.id === clause.id ? { ...row, text: e.target.value } : row))} />
            </Field>
            <button type="button" onClick={() => set('customClauses', (options.customClauses ?? []).filter((row) => row.id !== clause.id))}>Remove custom article {index + 1}</button>
          </div>
        ))}
        <button type="button" onClick={() => set('customClauses', [...(options.customClauses ?? []), { id: crypto.randomUUID(), title: '', text: '' }])}>Add custom article</button>
        <h3>Nonprobate asset inventory</h3>
        <p className="explain">Record beneficiary designations, jointly held property, and trust assets for planning. Inventory entries stay outside the will and do not create or update beneficiary designations.</p>
        {(options.nonProbateAssets ?? []).map((asset, index) => (
          <div key={asset.id}>
            <Field label={`Nonprobate asset ${index + 1} description`}>
              <input value={asset.description} onChange={(e) => set('nonProbateAssets', (options.nonProbateAssets ?? []).map((row) => row.id === asset.id ? { ...row, description: e.target.value } : row))} />
            </Field>
            <Field label={`Nonprobate asset ${index + 1} designated beneficiary / owner`}>
              <input value={asset.beneficiary} onChange={(e) => set('nonProbateAssets', (options.nonProbateAssets ?? []).map((row) => row.id === asset.id ? { ...row, beneficiary: e.target.value } : row))} />
            </Field>
            <Field label={`Nonprobate asset ${index + 1} notes`}>
              <textarea rows={2} value={asset.notes} onChange={(e) => set('nonProbateAssets', (options.nonProbateAssets ?? []).map((row) => row.id === asset.id ? { ...row, notes: e.target.value } : row))} />
            </Field>
            <button type="button" onClick={() => set('nonProbateAssets', (options.nonProbateAssets ?? []).filter((row) => row.id !== asset.id))}>Remove nonprobate asset {index + 1}</button>
          </div>
        ))}
        <button type="button" onClick={() => set('nonProbateAssets', [...(options.nonProbateAssets ?? []), { id: crypto.randomUUID(), description: '', beneficiary: '', notes: '' }])}>Add nonprobate asset</button>
      </section>
    </div>
  )
}
