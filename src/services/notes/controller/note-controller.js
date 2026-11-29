import NoteRepositories from '../repositories/note-repositories.js';
import { InvariantError, NotFoundError } from '../../../exceptions/index.js';
import response from '../../../utils/response.js';
import AuthorizationError from '../../../exceptions/authorization-error.js';

export const createNote = async (req, res, next) => {
  const { title, body, tags } = req.validated;
  const { id: owner } = req.user;

  const note = await NoteRepositories.createNote({
    title,
    body,
    tags,
    owner,
  });

  if (!note) {
    return next(new InvariantError('Catatan gagal ditambahkan'));
  }

  return response(res, 201, 'Catatan berhasil ditambahkan', { id: note.id });
};

export const getNotes = async (req, res) => {
  const { id: owner } = req.user;
  const notes = await NoteRepositories.getNotes(owner);
  return response(res, 200, 'Catatan sukses ditampilkan', { notes });
};

export const getNoteById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { id: credentialId } = req.user;

    const note = await NoteRepositories.getNoteById(id);
    if (!note) {
      return next(new NotFoundError('Catatan tidak ditemukan'));
    }

    const hasAccess = await NoteRepositories.verifyNoteAccess(id, credentialId);
    if (!hasAccess) {
      return next(new AuthorizationError('Anda tidak berhak mengakses resource ini'));
    }

    return response(res, 200, 'Catatan sukses ditampilkan', { note });
  } catch (err) {
    return next(err);
  }
};

export const editNoteById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, body, tags } = req.validated;
    const { id: credentialId } = req.user;

    const existingNote = await NoteRepositories.getNoteById(id);
    if (!existingNote) {
      return next(new NotFoundError('Catatan tidak ditemukan'));
    }

    const hasAccess = await NoteRepositories.verifyNoteAccess(id, credentialId);
    if (!hasAccess) {
      return next(new AuthorizationError('Anda tidak berhak mengakses resource ini'));
    }

    const note = await NoteRepositories.editNoteById(id, {
      id,
      title,
      body,
      tags,
    });
    if (!note) {
      return next(new NotFoundError('Catatan tidak ditemukan'));
    }

    return response(res, 200, 'Catatan berhasil diperbarui');
  } catch (err) {
    return next(err);
  }
};

export const deleteNoteById = async (req, res, next) => {
  const { id } = req.params;
  const { id: owner } = req.user;
  const existingNote = await NoteRepositories.getNoteById(id);
  if (!existingNote) {
    return next(new NotFoundError('Catatan tidak ditemukan'));
  }
  if (existingNote.owner !== owner) {
    return next(new AuthorizationError('Anda tidak berhak mengakses resource ini'));
  }
  const deletedNote = await NoteRepositories.deleteNoteById(id);
  if (!deletedNote) {
    return next(new NotFoundError('Catatan tidak ditemukan'));
  }
  return response(res, 200, 'Catatan berhasil dihapus');
};