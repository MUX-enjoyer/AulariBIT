-- El fil de benvinguda (el 2 a producció) passa a ser un avís (tipus «avis»): fixat a dalt del Fòrum, públic i sense
-- estat. L'estat és obligatori a la taula: com els avisos nous, es desa com a resolt perquè no
-- compti mai com a obert
UPDATE `contribucions` SET `tipus` = 'avis', `estat` = 'resolta', `public` = 1 WHERE `id` = 2 AND `assumpte` = 'Benvinguts a AulariBIT';
