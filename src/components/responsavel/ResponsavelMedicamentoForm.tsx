import React, { useRef, useState } from 'react';
import { ArrowLeft, Camera, Check, AlertCircle, Image as ImageIcon } from 'lucide-react';
import { Medication, MedicationStripe, VisualColor, VisualSymbol, Patient } from '../../types';
import { AVAILABLE_COLORS, AVAILABLE_SYMBOLS } from '../../services/storage';
import { classifyShift, MEDICATION_STRIPE_OPTIONS, sanitizeMedicationStripe } from '../../utils/rules';
import {
  isValidMedicationPhotoUrl,
  processImageFileToDataUrl,
} from '../../utils/medicationPhoto';
import { MedicationPhotoCameraModal } from './MedicationPhotoCameraModal';

interface ResponsavelMedicamentoFormProps {
  initialMedication?: Medication | null;
  patient: Patient;
  userName: string;
  onSave: (
    med: Omit<Medication, 'id'> & { id?: string }
  ) => { ok: true } | { ok: false; error: string } | void;
  onCancel: () => void;
}

export const ResponsavelMedicamentoForm: React.FC<ResponsavelMedicamentoFormProps> = ({
  initialMedication,
  patient,
  userName,
  onSave,
  onCancel,
}) => {
  const isEditing = Boolean(initialMedication);

  const [name, setName] = useState(initialMedication?.name || '');
  const [category, setCategory] = useState<'Rotina pessoal' | 'Outros cuidados'>(
    initialMedication?.category || 'Rotina pessoal'
  );
  const [selectedColor, setSelectedColor] = useState<VisualColor>(
    initialMedication?.visualColor || AVAILABLE_COLORS[0]
  );
  const [selectedSymbol, setSelectedSymbol] = useState<VisualSymbol>(
    initialMedication?.visualSymbol || AVAILABLE_SYMBOLS[0]
  );
  // New medications start without a photo so real packaging photography is genuinely provided;
  // editing preserves the existing photo (including pre-existing illustrative demo photos).
  const [photoUrl, setPhotoUrl] = useState<string>(
    initialMedication?.packagePhotoUrl?.trim() || ''
  );
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [isProcessingPhoto, setIsProcessingPhoto] = useState(false);
  const [showCameraModal, setShowCameraModal] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const photoCardRef = useRef<HTMLDivElement | null>(null);

  const [dose, setDose] = useState(initialMedication?.prescribedDose || '50 mg');
  const [doseInstructions, setDoseInstructions] = useState(
    initialMedication?.doseInstructions || '1 comprimido inteiro com água'
  );
  const [frequency, setFrequency] = useState(
    initialMedication?.prescribedFrequency || 'Conforme sua receita'
  );
  const [notes, setNotes] = useState(initialMedication?.prescriptionNotes || '');
  const [purpose, setPurpose] = useState(
    initialMedication?.purposeDescription || 'Para manter o tratamento e os cuidados conforme prescrição médica.'
  );
  const [time, setTime] = useState(initialMedication?.scheduleTimes[0] || '08:00');
  const [stripeClassification, setStripeClassification] = useState<MedicationStripe>(
    sanitizeMedicationStripe(initialMedication?.stripeClassification)
  );
  const [error, setError] = useState<string | null>(null);

  const hasValidPhoto = isValidMedicationPhotoUrl(photoUrl);

  const handleOpenGalleryPicker = () => {
    setPhotoError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
      fileInputRef.current.click();
    }
  };

  const handleGalleryFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessingPhoto(true);
    setPhotoError(null);
    try {
      const processedDataUrl = await processImageFileToDataUrl(file);
      setPhotoUrl(processedDataUrl);
      setPhotoError(null);
      setError(null);
    } catch (err) {
      setPhotoError(
        err instanceof Error && err.message
          ? err.message
          : 'Não foi possível carregar a imagem selecionada. Tente outro arquivo.'
      );
    } finally {
      setIsProcessingPhoto(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleCameraConfirm = (capturedDataUrl: string) => {
    setPhotoUrl(capturedDataUrl);
    setPhotoError(null);
    setError(null);
    setShowCameraModal(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidMedicationPhotoUrl(photoUrl)) {
      const msg =
        'A foto da embalagem é obrigatória. Tire uma foto com a câmera ou selecione uma imagem da galeria para continuar.';
      setPhotoError(msg);
      setError(msg);
      photoCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    if (!name.trim()) {
      setError('Por favor, informe o nome do medicamento.');
      return;
    }

    setPhotoError(null);
    setError(null);
    const shift = classifyShift(time);

    const saveResult = onSave({
      id: initialMedication?.id,
      patientId: patient.id,
      name: name.trim(),
      category,
      visualColor: selectedColor,
      visualSymbol: selectedSymbol,
      packagePhotoUrl: photoUrl.trim(),
      prescribedDose: dose.trim(),
      doseInstructions: doseInstructions.trim(),
      usageNote: initialMedication?.usageNote,
      prescribedFrequency: frequency.trim(),
      prescriptionNotes: notes.trim(),
      purposeDescription: purpose.trim(),
      scheduleTimes: [time],
      active: initialMedication ? initialMedication.active : true,
      shift,
      stripeClassification,
    });

    if (saveResult && !saveResult.ok) {
      setError(saveResult.error);
    }
  };

  return (
    <div className="w-full max-w-3xl lg:max-w-4xl mx-auto space-y-6 pb-24 lg:pb-32 pt-5 md:pt-7 px-4 sm:px-6 md:px-8 lg:px-10">
      {/* Back button */}
      <button
        onClick={onCancel}
        className="flex items-center gap-2 text-[#112A24] text-sm font-semibold hover:opacity-80 cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Voltar</span>
      </button>

      {/* Header */}
      <div>
        <h1 className="text-3xl font-black text-[#112A24] tracking-tight">
          {isEditing ? 'Editar medicamento' : 'Cadastrar medicamento'}
        </h1>
        <p className="text-xs font-bold text-gray-500 mt-1">
          Responsável autorizado • {userName}
        </p>
        <span className="inline-block mt-1 text-[11px] font-bold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
          {isEditing ? '✎ Alterações ainda não salvas' : '✎ Novo cadastro • ainda não salvo'}
        </span>
        <p className="text-xs text-gray-500 mt-2">
          Preencha com sua receita em mãos. Confira os dados antes de salvar.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Foto de Embalagem (obrigatória) */}
        <div
          ref={photoCardRef}
          className={`rounded-3xl border bg-white p-5 shadow-xs space-y-3 transition-colors ${
            photoError ? 'border-red-300 ring-1 ring-red-200' : 'border-gray-200'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="block text-sm font-black text-[#112A24]">
              Foto de embalagem <span className="text-red-600" aria-hidden="true">*</span>
            </label>
            <span className="text-[11px] font-bold text-[#175246] bg-[#EAF3F0] border border-[#175246]/20 px-2.5 py-0.5 rounded-full">
              Obrigatória
            </span>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,image/*"
            onChange={handleGalleryFileChange}
            aria-label="Selecionar foto da embalagem pela galeria ou arquivos"
            className="sr-only"
          />

          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div
              className={`relative h-24 w-24 rounded-2xl overflow-hidden shrink-0 flex flex-col items-center justify-center ${
                hasValidPhoto
                  ? 'bg-gray-50 border-2 border-[#175246]/40'
                  : photoError
                  ? 'bg-red-50/70 border-2 border-dashed border-red-300 text-red-600'
                  : 'bg-gray-50 border-2 border-dashed border-gray-300 text-gray-400'
              }`}
            >
              {hasValidPhoto ? (
                <img
                  src={photoUrl}
                  alt="Foto da embalagem do medicamento"
                  className="h-full w-full object-cover"
                />
              ) : (
                <>
                  <Camera className="h-6 w-6 mb-1" aria-hidden="true" />
                  <span className="text-[10px] font-bold text-center px-1 leading-tight">
                    Sem foto
                  </span>
                </>
              )}
            </div>

            <div className="space-y-2 flex-1 min-w-0">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={isProcessingPhoto}
                  onClick={() => {
                    setPhotoError(null);
                    setShowCameraModal(true);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-[#175246] text-white text-xs font-bold hover:bg-[#124238] disabled:opacity-60 transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Camera className="h-3.5 w-3.5" />
                  <span>{hasValidPhoto ? 'Tirar nova foto' : 'Tirar foto'}</span>
                </button>

                <button
                  type="button"
                  disabled={isProcessingPhoto}
                  onClick={handleOpenGalleryPicker}
                  className="px-3.5 py-2 rounded-xl border border-[#175246] text-xs font-bold text-[#175246] hover:bg-[#EAF3F0] disabled:opacity-60 transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <ImageIcon className="h-3.5 w-3.5" />
                  <span>
                    {isProcessingPhoto
                      ? 'Carregando foto...'
                      : hasValidPhoto
                      ? 'Trocar pela galeria'
                      : 'Escolher da galeria'}
                  </span>
                </button>
              </div>

              <p className="text-[11px] text-gray-500 leading-snug">
                {hasValidPhoto
                  ? 'Foto pronta para salvar. Você pode substituí-la pela câmera ou pela galeria do dispositivo.'
                  : 'Use a embalagem real pela câmera ou selecione uma imagem da galeria para facilitar o reconhecimento pelo paciente.'}
              </p>
            </div>
          </div>

          {photoError && (
            <div
              role="alert"
              className="flex items-center gap-2 p-2.5 bg-red-50 text-red-700 rounded-xl text-xs font-semibold border border-red-200"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{photoError}</span>
            </div>
          )}
        </div>

        {/* Cor de Identificação */}
        <div className="rounded-3xl border border-gray-200 bg-white p-5 shadow-xs space-y-3">
          <label className="block text-sm font-black text-[#112A24]">
            Cor de identificação
          </label>
          <p className="text-xs text-gray-500">
            Escolha uma cor para ajudar a identificar o medicamento.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {AVAILABLE_COLORS.map((col) => {
              const isSelected = selectedColor.id === col.id;
              return (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => setSelectedColor(col)}
                  className={`p-3 rounded-2xl border-2 flex items-center justify-between transition-all cursor-pointer ${
                    isSelected
                      ? 'border-[#175246] bg-[#EAF3F0] font-black text-[#175246]'
                      : 'border-gray-200 text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="h-4 w-4 rounded-full border border-black/10"
                      style={{ backgroundColor: col.hex }}
                    />
                    <span className="text-xs">{col.name}</span>
                  </div>
                  {isSelected && <span className="text-[10px] font-bold">●</span>}
                </button>
              );
            })}
          </div>
        </div>

        {/* Símbolo Preto */}
        <div className="rounded-3xl border border-gray-200 bg-white p-5 shadow-xs space-y-3">
          <label className="block text-sm font-black text-[#112A24]">
            Símbolo preto
          </label>
          <p className="text-xs text-gray-500">
            Escolha um símbolo preto para ajudar a identificar o medicamento.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {AVAILABLE_SYMBOLS.map((sym) => {
              const isSelected = selectedSymbol.id === sym.id;
              return (
                <button
                  key={sym.id}
                  type="button"
                  onClick={() => setSelectedSymbol(sym)}
                  className={`p-3 rounded-2xl border-2 flex items-center justify-between transition-all cursor-pointer ${
                    isSelected
                      ? 'border-[#175246] bg-[#EAF3F0] font-black text-[#175246]'
                      : 'border-gray-200 text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-base font-black text-black">
                      {sym.symbol}
                    </span>
                    <span className="text-xs">{sym.label}</span>
                  </div>
                  {isSelected && <span className="text-[10px] font-bold">●</span>}
                </button>
              );
            })}
          </div>
        </div>

        {/* Nome para identificar */}
        <div className="rounded-3xl border border-gray-200 bg-white p-5 shadow-xs space-y-3">
          <label className="block text-sm font-black text-[#112A24]">
            Nome para identificar
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex: Medicamento A, Losartana Potássica"
            className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 text-sm focus:border-[#175246] focus:outline-none"
          />
        </div>

        {/* Categoria de Organização */}
        <div className="rounded-3xl border border-gray-200 bg-white p-5 shadow-xs space-y-3">
          <label className="block text-sm font-black text-[#112A24]">
            Categoria de organização
          </label>

          <div className="space-y-2">
            {[
              { id: 'Rotina pessoal', label: 'Rotina pessoal' },
              { id: 'Outros cuidados', label: 'Outros cuidados' },
            ].map((cat) => {
              const isSelected = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id as any)}
                  className={`w-full p-3.5 rounded-2xl border-2 flex items-center gap-3 transition-all cursor-pointer ${
                    isSelected
                      ? 'border-[#175246] bg-[#EAF3F0] font-bold text-[#175246]'
                      : 'border-gray-200 text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <span
                    className={`h-4 w-4 rounded-full border flex items-center justify-center ${
                      isSelected ? 'border-[#175246] bg-[#175246]' : 'border-gray-400'
                    }`}
                  >
                    {isSelected && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                  </span>
                  <span className="text-sm">{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Classificação de Tarja (informativa) */}
        <div className="rounded-3xl border border-gray-200 bg-white p-5 shadow-xs space-y-3">
          <div>
            <label className="block text-sm font-black text-[#112A24]">
              Classificação de tarja
            </label>
            <p className="text-xs text-gray-500 mt-0.5">
              Informação de referência conforme a embalagem. Não altera horários nem lembretes.
            </p>
          </div>

          <div className="space-y-2" role="radiogroup" aria-label="Classificação de tarja">
            {MEDICATION_STRIPE_OPTIONS.map((option) => {
              const isSelected = stripeClassification === option.id;
              const indicatorColor =
                option.id === 'tarja-preta'
                  ? 'bg-neutral-900'
                  : option.id === 'tarja-vermelha'
                  ? 'bg-red-600'
                  : 'bg-gray-300';

              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => setStripeClassification(option.id)}
                  className={`w-full p-3.5 rounded-2xl border-2 flex items-center justify-between gap-3 transition-all text-left cursor-pointer ${
                    isSelected
                      ? 'border-[#175246] bg-[#EAF3F0] font-bold text-[#175246]'
                      : 'border-gray-200 text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`h-4 w-4 rounded-full border flex items-center justify-center shrink-0 ${
                        isSelected ? 'border-[#175246] bg-[#175246]' : 'border-gray-400'
                      }`}
                    >
                      {isSelected && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                    </span>
                    <span className={`h-2.5 w-2.5 rounded-xs shrink-0 ${indicatorColor}`} aria-hidden="true" />
                    <span className="text-sm">{option.label}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Horário Principal do Lembrete */}
        <div className="rounded-3xl border border-gray-200 bg-white p-5 shadow-xs space-y-3">
          <label className="block text-sm font-black text-[#112A24]">
            Horário do lembrete
          </label>
          <input
            type="time"
            required
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 text-base font-bold text-[#112A24] focus:border-[#175246] focus:outline-none"
          />
        </div>

        {/* Quantidade prescrita */}
        <div className="rounded-3xl border border-gray-200 bg-white p-5 shadow-xs space-y-2">
          <label className="block text-sm font-black text-[#112A24]">
            Quantidade prescrita
          </label>
          <input
            type="text"
            value={dose}
            onChange={(e) => setDose(e.target.value)}
            placeholder="Ex: 50 mg, 1 comprimido"
            className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 text-sm focus:border-[#175246] focus:outline-none"
          />
          <p className="text-[11px] text-gray-500">
            Copie exatamente como está na receita.
          </p>
        </div>

        {/* Frequência prescrita */}
        <div className="rounded-3xl border border-gray-200 bg-white p-5 shadow-xs space-y-2">
          <label className="block text-sm font-black text-[#112A24]">
            Frequência prescrita
          </label>
          <input
            type="text"
            value={frequency}
            onChange={(e) => setFrequency(e.target.value)}
            placeholder="Ex: 1 vez ao dia, A cada 12 horas"
            className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 text-sm focus:border-[#175246] focus:outline-none"
          />
          <p className="text-[11px] text-gray-500">
            Transcreva da receita. Não sugerimos uma frequência.
          </p>
        </div>

        {/* Orientações da receita (opcional) */}
        <div className="rounded-3xl border border-gray-200 bg-white p-5 shadow-xs space-y-2">
          <label className="block text-sm font-black text-[#112A24]">
            Orientações da receita (opcional)
          </label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Ex: Tomar com água após o café da manhã. Deixe em branco se não houver."
            className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 text-sm focus:border-[#175246] focus:outline-none"
          />
        </div>

        {/* Para que serve (descrição falada no app do idoso) */}
        <div className="rounded-3xl border border-gray-200 bg-white p-5 shadow-xs space-y-2">
          <label className="block text-sm font-black text-[#112A24]">
            Para que serve (Explicativo para o idoso)
          </label>
          <input
            type="text"
            value={purpose}
            onChange={(e) => setPurpose(e.target.value)}
            placeholder="Ex: Para o coração e manter a pressão controlada."
            className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 text-sm focus:border-[#175246] focus:outline-none"
          />
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-center gap-2 p-3 bg-red-50 text-red-700 rounded-xl text-xs border border-red-200"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Action Buttons */}
        <div className="space-y-2.5 pt-2">
          <button
            type="submit"
            disabled={isProcessingPhoto}
            className="w-full py-4 rounded-2xl bg-[#175246] text-white font-black text-base flex items-center justify-center gap-2 hover:bg-[#124238] disabled:opacity-60 active:scale-[0.98] transition-all shadow-md cursor-pointer"
          >
            <Check className="h-5 w-5" />
            <span>Salvar medicamento</span>
          </button>

          <button
            type="button"
            onClick={onCancel}
            className="w-full py-3.5 rounded-xl border border-gray-300 text-gray-700 font-bold text-sm hover:bg-gray-50 active:scale-95 transition-all cursor-pointer"
          >
            Cancelar cadastro
          </button>
        </div>
      </form>

      {showCameraModal && (
        <MedicationPhotoCameraModal
          onConfirmPhoto={handleCameraConfirm}
          onSelectFromGallery={() => {
            setShowCameraModal(false);
            setTimeout(() => handleOpenGalleryPicker(), 0);
          }}
          onClose={() => setShowCameraModal(false)}
        />
      )}
    </div>
  );
};
