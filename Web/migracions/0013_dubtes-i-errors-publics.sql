-- Els dubtes i els errors són públics (TIPUS_PUBLICS): també els que es van enviar abans que el Fòrum ho fos
UPDATE `contribucions` SET `public` = 1 WHERE `tipus` IN ('dubte', 'error');
