import { FunctionsHttpError } from '@supabase/supabase-js';
import { supabase } from '../utils/supabase/supabase'; // ajuste o caminho se necessário
import { soDigitos, type CurriculumFormData, type Unidade } from '../pages/repository/curriculumSchema'; // ajuste o caminho


export interface CurriculoItem {
  id: string;
  nome: string;
  cpf: string | null;
  email: string | null;
  contato: string | null;
  endereco: string | null;
  unidades: Unidade[];
  area: string;
  cargo: string;
  data: string;
  driveFileId: string;
  arquivoNome: string;
  tamanhoBytes: number;
  blacklisted: boolean;
  blacklistMotivo: string | null;
  blacklistIncluidoEm: string | null;
}

interface CurriculoRow {
  id: string;
  nome_candidato: string;
  candidato_cpf: string | null;
  unidades: Unidade[];
  area: string;
  cargo: string;
  drive_file_id: string;
  arquivo_nome: string;
  tamanho_bytes: number;
  criado_em: string;
  curriculos_blacklist:
  | { curriculo_id: string; motivo: string | null; incluido_em: string | null }[]
  | { curriculo_id: string; motivo: string | null; incluido_em: string | null }
  | null;
}

interface ProfileContatoRow {
  cpf: string | null;
  email: string | null;
  contato: string | null;
  endereco: string | null;
}

export async function listarCurriculos(unidade?: Unidade): Promise<CurriculoItem[]> {
  let query = supabase
    .from('curriculos')
    .select(
      `
      id,
      nome_candidato,
      candidato_cpf,
      unidades,
      area,
      cargo,
      drive_file_id,
      arquivo_nome,
      tamanho_bytes,
      criado_em,
      curriculos_blacklist ( curriculo_id, motivo, incluido_em )
    `
    )
    .order('criado_em', { ascending: false });

    if (unidade) {
    query = query.contains('unidades', [unidade]);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(error.message || 'Não foi possível carregar os currículos.');
  }

  const rows = (data ?? []) as CurriculoRow[];

  // Busca os dados pessoais na tabela Profile usando os CPFs encontrados
  const cpfs = Array.from(
    new Set(rows.map((r) => r.candidato_cpf).filter((cpf): cpf is string => Boolean(cpf)))
  );

  const profilePorCpf = new Map<string, ProfileContatoRow>();

  if (cpfs.length > 0) {
    const { data: profiles } = await supabase
      .from('Profile')
      .select('cpf, email, contato, endereco')
      .in('cpf', cpfs);

    for (const p of (profiles ?? []) as ProfileContatoRow[]) {
      if (p.cpf) profilePorCpf.set(p.cpf, p);
    }
  }

  return rows.map((row) => {
    const bl = Array.isArray(row.curriculos_blacklist)
      ? row.curriculos_blacklist[0]
      : row.curriculos_blacklist;

    const perfil = row.candidato_cpf ? profilePorCpf.get(row.candidato_cpf) : undefined;

    return {
      id: row.id,
      nome: row.nome_candidato,
      cpf: row.candidato_cpf,
      email: perfil?.email ?? null,
      contato: perfil?.contato ?? null,
      endereco: perfil?.endereco ?? null,
      unidades: Array.isArray(row.unidades) && row.unidades.length > 0 ? row.unidades : ['FAP'],
      area: row.area,
      cargo: row.cargo,
      data: new Date(row.criado_em).toLocaleDateString('pt-BR'),
      driveFileId: row.drive_file_id,
      arquivoNome: row.arquivo_nome,
      tamanhoBytes: row.tamanho_bytes,
      blacklisted: Boolean(bl),
      blacklistMotivo: bl?.motivo ?? null,
      blacklistIncluidoEm: bl?.incluido_em
        ? new Date(bl.incluido_em).toLocaleDateString('pt-BR')
        : null,
    };
  });
}

export async function adicionarNaBlacklist(
  curriculoId: string,
  motivo: string
): Promise<{ motivo: string | null; incluidoEm: string }> {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const motivoLimpo = motivo.trim() || null;

  const { data, error } = await supabase
    .from('curriculos_blacklist')
    .insert({
      curriculo_id: curriculoId,
      motivo: motivoLimpo,
      incluido_por: user?.id ?? null,
    })
    .select('motivo, incluido_em')
    .single();

  if (error) {
    throw new Error(error.message || 'Não foi possível adicionar à Lista Negra.');
  }

  return {
    motivo: data?.motivo ?? motivoLimpo,
    incluidoEm: data?.incluido_em
      ? new Date(data.incluido_em).toLocaleDateString('pt-BR')
      : new Date().toLocaleDateString('pt-BR'),
  };
}

export async function atualizarMotivoBlacklist(
  curriculoId: string,
  motivo: string
): Promise<string | null> {
  const motivoLimpo = motivo.trim() || null;

  const { error } = await supabase
    .from('curriculos_blacklist')
    .update({ motivo: motivoLimpo })
    .eq('curriculo_id', curriculoId);

  if (error) {
    throw new Error(error.message || 'Não foi possível atualizar o motivo.');
  }

  return motivoLimpo;
}

export async function removerDaBlacklist(curriculoId: string): Promise<void> {
  const { error } = await supabase
    .from('curriculos_blacklist')
    .delete()
    .eq('curriculo_id', curriculoId);

  if (error) {
    throw new Error(error.message || 'Não foi possível remover da Lista Negra.');
  }
}

export function obterUrlPdfDrive(driveFileId: string): string {
  return `https://drive.google.com/file/d/${driveFileId}/view`;
}

export interface EditarCurriculoPayload {
  curriculoId: string;
  nome: string;
  cpf: string;
  email: string;
  contato: string;
  endereco: string;
  unidades: Unidade[]
  area: string;
  cargo: string;
  arquivo?: File | null;
}

export async function editarCurriculo(
  payload: EditarCurriculoPayload
): Promise<{ driveFileId: string; arquivoNome: string; tamanhoBytes: number }> {
  const formData = new FormData();
  formData.append('curriculoId', payload.curriculoId);
  formData.append('nome', payload.nome);
  formData.append('cpf', payload.cpf);
  formData.append('email', payload.email);
  formData.append('contato', payload.contato);
  formData.append('endereco', payload.endereco);
  formData.append('unidades', JSON.stringify(payload.unidades));
  formData.append('area', payload.area);
  formData.append('cargo', payload.cargo);

  if (payload.arquivo) {
    formData.append('arquivo', payload.arquivo);
  }

  // Substitua 'update-curriculum' pelo slug da URL gerada no Supabase, se for diferente
  const { data, error } = await supabase.functions.invoke('update-curriculum', {
    body: formData,
  });

  if (error) {
    throw new Error(error.message || 'Não foi possível editar o currículo.');
  }

  if (data?.error) {
    throw new Error(data.error);
  }

  return data;
}

export async function excluirCurriculo(curriculoId: string): Promise<void> {
  // Substitua 'delete-curriculum' pelo slug da URL gerada no Supabase, se for diferente
  const { data, error } = await supabase.functions.invoke('delete-curriculum', {
    body: { curriculoId },
  });

  if (error) {
    throw new Error(error.message || 'Não foi possível excluir o currículo.');
  }

  if (data?.error) {
    throw new Error(data.error);
  }
}

export interface CurriculoCriadoResponse {
  id: string;
  nome_candidato: string;
  candidato_cpf: string;
  candidato_id: string | null;
  area: string;
  cargo: string;
  drive_file_id: string;
  arquivo_nome: string;
  tamanho_bytes: number;
  aviso?: string;
}

export type AreasECargosMap = Record<string, string[]>;

export async function buscarAreasECargos(): Promise<AreasECargosMap> {
  const { data, error } = await supabase
    .from('area_cargos')
    .select('area, cargo')
    .eq('ativo', true)
    .order('area', { ascending: true })
    .order('cargo', { ascending: true });

  if (error) {
    throw new Error('Não foi possível carregar as áreas e cargos.');
  }

  return (data ?? []).reduce<AreasECargosMap>((acc, item) => {
    if (!acc[item.area]) acc[item.area] = [];
    acc[item.area].push(item.cargo);
    return acc;
  }, {});
}

export async function enviarCurriculo(
  data: CurriculumFormData,
  ehRh: boolean
): Promise<CurriculoCriadoResponse> {
  const formData = new FormData();
  formData.append('nome', data.nome);
  formData.append('cpf', soDigitos(data.cpf));
  formData.append('email', data.email);
  formData.append('contato', soDigitos(data.telefone));
  formData.append('area', data.area);
  formData.append('cargo', data.cargo);
  formData.append('unidades', JSON.stringify(data.unidades));
  formData.append('endereco', data.endereco);
  formData.append('arquivo', data.arquivo[0]);

  if (ehRh && data.blacklist) {
    formData.append('blacklist', 'true');
    if (data.blacklist_motivo) {
      formData.append('blacklist_motivo', data.blacklist_motivo);
    }
  }

  const { data: result, error } =
    await supabase.functions.invoke<CurriculoCriadoResponse>('smart-responder', {
      body: formData,
    });

  if (error) {
    let mensagem = 'Não foi possível enviar o currículo. Tente novamente.';
    if (error instanceof FunctionsHttpError) {
      const body = await error.context.json().catch(() => null);
      if (body?.erro) mensagem = body.erro;
    }
    throw new Error(mensagem);
  }

  if (!result) {
    throw new Error('O servidor retornou uma resposta vazia.');
  }

  return result;
}