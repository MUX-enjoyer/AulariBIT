-- La carpeta Apunts/ del repositori ara és Material/: les propostes desen el camí del fitxer.
UPDATE `propostes` SET `cami` = 'Material/' || substr(`cami`, 8) WHERE `cami` LIKE 'Apunts/%';
