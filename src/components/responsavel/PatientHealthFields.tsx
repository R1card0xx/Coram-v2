import React from 'react';
import { BloodType } from '../../types';
import { VALID_BLOOD_TYPES } from '../../utils/rules';

export interface PatientHealthFormValues {
  healthConditions: string;
  bloodType: BloodType | '';
  allergies: string;
  lastAppointmentDate: string;
  additionalInfo: string;
}

export const EMPTY_PATIENT_HEALTH_VALUES: PatientHealthFormValues = {
  healthConditions: '',
  bloodType: '',
  allergies: '',
  lastAppointmentDate: '',
  additionalInfo: '',
};

interface PatientHealthFieldsProps {
  idPrefix: string;
  values: PatientHealthFormValues;
  onChange: <K extends keyof PatientHealthFormValues>(
    field: K,
    value: PatientHealthFormValues[K]
  ) => void;
}

export const PatientHealthFields: React.FC<PatientHealthFieldsProps> = ({
  idPrefix,
  values,
  onChange,
}) => {
  return (
    <div className="space-y-3.5">
      <div>
        <label
          htmlFor={`${idPrefix}-health-conditions`}
          className="block text-xs font-semibold text-[#185346] mb-1.5"
        >
          Doenças e condições de saúde (opcional)
        </label>
        <textarea
          id={`${idPrefix}-health-conditions`}
          rows={2}
          value={values.healthConditions}
          onChange={(e) => onChange('healthConditions', e.target.value)}
          placeholder="Ex: Hipertensão, diabetes, artrite"
          className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-200 text-sm focus:border-[#175246] focus:outline-none resize-none bg-white"
        />
      </div>

      <div>
        <label
          htmlFor={`${idPrefix}-blood-type`}
          className="block text-xs font-semibold text-[#185346] mb-1.5"
        >
          Tipo sanguíneo (opcional)
        </label>
        <select
          id={`${idPrefix}-blood-type`}
          value={values.bloodType}
          onChange={(e) => onChange('bloodType', e.target.value as BloodType | '')}
          className="w-full px-3.5 py-2.5 rounded-xl border-2 border-gray-200 text-sm focus:border-[#175246] focus:outline-none bg-white"
        >
          <option value="">Não informado</option>
          {VALID_BLOOD_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor={`${idPrefix}-last-appointment`}
          className="block text-xs font-semibold text-[#185346] mb-1.5"
        >
          Data da última consulta (opcional)
        </label>
        <input
          id={`${idPrefix}-last-appointment`}
          type="date"
          value={values.lastAppointmentDate}
          onChange={(e) => onChange('lastAppointmentDate', e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-xl border-2 border-gray-200 text-sm focus:border-[#175246] focus:outline-none bg-white"
        />
      </div>

      <div>
        <label
          htmlFor={`${idPrefix}-allergies`}
          className="block text-xs font-semibold text-[#185346] mb-1.5"
        >
          Alergias (opcional)
        </label>
        <textarea
          id={`${idPrefix}-allergies`}
          rows={2}
          value={values.allergies}
          onChange={(e) => onChange('allergies', e.target.value)}
          placeholder="Ex: Dipirona, penicilina, lactose"
          className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-200 text-sm focus:border-[#175246] focus:outline-none resize-none bg-white"
        />
      </div>

      <div>
        <label
          htmlFor={`${idPrefix}-additional-info`}
          className="block text-xs font-semibold text-[#185346] mb-1.5"
        >
          Informações adicionais (opcional)
        </label>
        <textarea
          id={`${idPrefix}-additional-info`}
          rows={2}
          value={values.additionalInfo}
          onChange={(e) => onChange('additionalInfo', e.target.value)}
          placeholder="Observações importantes para o acompanhamento"
          className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-200 text-sm focus:border-[#175246] focus:outline-none resize-none bg-white"
        />
      </div>
    </div>
  );
};
