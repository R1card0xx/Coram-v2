import React, { useState } from 'react';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import { storageService } from '../../services/storage';
import { AuthSession } from '../../types';
import { resolveBrazilianUfCode } from '../../utils/uf';
import { UfCombobox } from './UfCombobox';

interface ResponsavelRegisterViewProps {
  onBack: () => void;
  onSuccess: (session: AuthSession) => void;
}

export const ResponsavelRegisterView: React.FC<ResponsavelRegisterViewProps> = ({
  onBack,
  onSuccess,
}) => {
  const [profileType, setProfileType] = useState<'responsavel' | 'profissional'>('responsavel');
  const [step, setStep] = useState<number>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form states (empty by default — no pre-filled credentials or personal data)
  const [relationship, setRelationship] = useState('');
  
  // Professional data
  const [profession, setProfession] = useState('');
  const [council, setCouncil] = useState('');
  const [councilNumber, setCouncilNumber] = useState('');
  const [councilUF, setCouncilUF] = useState('');
  const [workplace, setWorkplace] = useState('');
  const [city, setCity] = useState('');
  const [stateUF, setStateUF] = useState('');
  const [workHours, setWorkHours] = useState('');

  // Personal data
  const [name, setName] = useState('');
  const [cpf, setCpf] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleNext = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (profileType === 'responsavel') {
      if (step === 1) {
        setStep(2);
      } else if (step === 2) {
        setStep(3); // Go to personal data
      } else {
        await submitRegistration();
      }
    } else {
      // Profissional
      if (step === 1) {
        setStep(2); // Professional registry
      } else if (step === 2) {
        setStep(3); // Workplace
      } else if (step === 3) {
        setStep(4); // Personal data
      } else {
        await submitRegistration();
      }
    }
  };

  const submitRegistration = async () => {
    if (!name.trim()) {
      setError('Por favor, informe seu nome completo.');
      return;
    }
    if (!email.trim() || !password) {
      setError('Informe e-mail e senha para criar sua conta.');
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await storageService.registerResponsible({
        role: profileType,
        name,
        email,
        password,
        relationship,
        profession,
        council,
        councilNumber,
        councilUF: resolveBrazilianUfCode(councilUF),
        workplace,
        city,
        stateUF: resolveBrazilianUfCode(stateUF),
        workHours,
        cpf,
        birthDate,
        phone,
      });

      if (!result.ok) {
        setError(result.error);
        return;
      }

      onSuccess(result.session);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBackStep = () => {
    if (step > 1) {
      setStep(step - 1);
    } else {
      onBack();
    }
  };

  return (
    <div className="relative min-h-screen w-full flex flex-col justify-between sm:justify-center bg-white overflow-x-hidden select-none">
      {/* Decorative circles (existing elements, proportionally adapted to viewport edges) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -top-20 -right-20 h-64 w-64 sm:h-72 sm:w-72 sm:-top-28 sm:-right-28 md:h-96 md:w-96 md:-top-36 md:-right-36 lg:h-[440px] lg:w-[440px] lg:-top-44 lg:-right-44 xl:h-[500px] xl:w-[500px] xl:-top-52 xl:-right-52 [@media(max-height:520px)]:h-48 [@media(max-height:520px)]:w-48 [@media(max-height:520px)]:-top-20 [@media(max-height:520px)]:-right-20 rounded-full border-[10px] md:border-[12px] lg:border-[14px] border-[#185346]" />
        <div className="absolute -bottom-24 -left-24 h-56 w-56 sm:h-64 sm:w-64 sm:-bottom-28 sm:-left-28 md:h-80 md:w-80 md:-bottom-32 md:-left-32 lg:h-[380px] lg:w-[380px] lg:-bottom-40 lg:-left-40 xl:h-[440px] xl:w-[440px] xl:-bottom-48 xl:-left-48 [@media(max-height:520px)]:h-44 [@media(max-height:520px)]:w-44 [@media(max-height:520px)]:-bottom-20 [@media(max-height:520px)]:-left-20 rounded-full border-[10px] md:border-[12px] lg:border-[14px] border-[#185346]" />
      </div>

      <div className="relative z-10 w-full max-w-md sm:max-w-lg mx-auto px-6 py-6 sm:py-10 [@media(max-height:520px)]:py-4">
        {/* Back Button */}
        <button
          onClick={handleBackStep}
          className="flex items-center gap-2 text-[#112A24] text-base font-medium py-2 hover:opacity-80 cursor-pointer"
        >
          <ArrowLeft className="h-5 w-5" />
          <span>Voltar</span>
        </button>

        {/* Logo */}
        <div className="mt-6 mb-6">
          <img
            src="/assets/aistudio/App-logo_83c67dbf.svg"
            alt="Coram+"
            className="h-9 object-contain"
          />
        </div>

        {/* Title */}
        <h1 className="text-3xl font-black text-[#112A24] tracking-tight">
          Criar conta
        </h1>
        <p className="mt-2 text-sm text-gray-700 leading-relaxed font-normal">
          Crie sua conta e faça parte de uma rotina de cuidados mais simples, organizada e acolhedora.
        </p>

        <form onSubmit={handleNext} className="mt-6 space-y-4">
          <div key={`${profileType}-${step}`} className="coram-view-enter relative z-20">
          {/* STEP 1: Escolha do perfil */}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-[#185346] mb-2">
                  Você é profissional ou responsável?
                </label>
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => setProfileType('responsavel')}
                    className={`w-full p-4 rounded-xl text-left border-2 flex items-center justify-between cursor-pointer transition-all ${
                      profileType === 'responsavel'
                        ? 'border-[#175246] bg-[#EAF3F0] font-bold text-[#175246]'
                        : 'border-gray-200 text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <span>Responsável</span>
                    {profileType === 'responsavel' && <span className="text-xs bg-[#175246] text-white px-2 py-0.5 rounded-full">Selecionado</span>}
                  </button>

                  <button
                    type="button"
                    onClick={() => setProfileType('profissional')}
                    className={`w-full p-4 rounded-xl text-left border-2 flex items-center justify-between cursor-pointer transition-all ${
                      profileType === 'profissional'
                        ? 'border-[#175246] bg-[#EAF3F0] font-bold text-[#175246]'
                        : 'border-gray-200 text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <span>Profissional de Saúde</span>
                    {profileType === 'profissional' && <span className="text-xs bg-[#175246] text-white px-2 py-0.5 rounded-full">Selecionado</span>}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* RESPONSAVEL STEP 2: Relação com o paciente */}
          {profileType === 'responsavel' && step === 2 && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-[#185346] mb-1.5">
                  Qual sua relação com o paciente?
                </label>
                <input
                  type="text"
                  required
                  value={relationship}
                  onChange={(e) => setRelationship(e.target.value)}
                  placeholder="Ex: Filho(a), Cônjuge, Cuidador"
                  className="w-full px-4 py-3.5 rounded-xl border-2 border-gray-200 text-gray-800 focus:border-[#175246] focus:outline-none"
                />
              </div>
            </div>
          )}

          {/* PROFISSIONAL STEP 2: Registro profissional */}
          {profileType === 'profissional' && step === 2 && (
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-[#185346]">Registro profissional</h3>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Profissão</label>
                <input
                  type="text"
                  value={profession}
                  onChange={(e) => setProfession(e.target.value)}
                  placeholder="Enfermeiro(a), Médico(a)"
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 text-sm focus:border-[#175246] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Conselho profissional</label>
                <input
                  type="text"
                  value={council}
                  onChange={(e) => setCouncil(e.target.value)}
                  placeholder="COREN, CRM"
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 text-sm focus:border-[#175246] focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Número de registro</label>
                  <input
                    type="text"
                    value={councilNumber}
                    onChange={(e) => setCouncilNumber(e.target.value)}
                    placeholder="123456"
                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 text-sm focus:border-[#175246] focus:outline-none"
                  />
                </div>
                <div>
                  <UfCombobox
                    id="prof-council-uf"
                    label="UF"
                    value={councilUF}
                    onChange={setCouncilUF}
                    placeholder="SP"
                  />
                </div>
              </div>
            </div>
          )}

          {/* PROFISSIONAL STEP 3: Local de trabalho */}
          {profileType === 'profissional' && step === 3 && (
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-[#185346]">Local de trabalho</h3>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Endereço / Unidade</label>
                <input
                  type="text"
                  value={workplace}
                  onChange={(e) => setWorkplace(e.target.value)}
                  placeholder="Av. Principal, 100 - Clínica Bem Viver"
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 text-sm focus:border-[#175246] focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Cidade</label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="São Paulo"
                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 text-sm focus:border-[#175246] focus:outline-none"
                  />
                </div>
                <div>
                  <UfCombobox
                    id="prof-state-uf"
                    label="Estado (UF)"
                    value={stateUF}
                    onChange={setStateUF}
                    placeholder="SP"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Horário de funcionamento</label>
                <input
                  type="text"
                  value={workHours}
                  onChange={(e) => setWorkHours(e.target.value)}
                  placeholder="08h às 18h"
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 text-sm focus:border-[#175246] focus:outline-none"
                />
              </div>
            </div>
          )}

          {/* FINAL STEP: Dados pessoais (Nome, CPF, Data Nasc, Número, E-mail, Senha) */}
          {((profileType === 'responsavel' && step === 3) || (profileType === 'profissional' && step === 4)) && (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#185346] mb-1">Nome completo</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Fulano da Silva"
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-gray-200 text-sm focus:border-[#175246] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#185346] mb-1">CPF</label>
                <input
                  type="text"
                  value={cpf}
                  onChange={(e) => setCpf(e.target.value)}
                  placeholder="000.000.000-00"
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-gray-200 text-sm focus:border-[#175246] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#185346] mb-1">Data de Nascimento</label>
                <input
                  type="text"
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  placeholder="00/00/0000"
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-gray-200 text-sm focus:border-[#175246] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#185346] mb-1">Telefone (Número)</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="(11) 90000-0000"
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-gray-200 text-sm focus:border-[#175246] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#185346] mb-1">E-mail</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="exemplo@exemplo.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-gray-200 text-sm focus:border-[#175246] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#185346] mb-1">Senha</label>
                <input
                  type="password"
                  required
                  autoComplete="new-password"
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mínimo de 6 caracteres"
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-gray-200 text-sm focus:border-[#175246] focus:outline-none"
                />
              </div>
            </div>
          )}
          </div>

          {error && (
            <div className="flex items-center gap-2 p-3 bg-red-50 text-red-700 rounded-xl text-sm border border-red-200">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="pt-4">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 rounded-full bg-[#175246] text-white font-bold text-lg hover:bg-[#124238] active:scale-[0.98] transition-all shadow-md cursor-pointer disabled:opacity-60"
            >
              {isSubmitting
                ? 'Criando conta...'
                : (profileType === 'responsavel' && step === 3) ||
                  (profileType === 'profissional' && step === 4)
                ? 'Concluir cadastro'
                : 'Continuar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
