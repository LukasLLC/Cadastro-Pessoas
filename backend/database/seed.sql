-- Cadastros de exemplo (dados FICTÍCIOS).
-- Executado por bin/init-db.php só quando a tabela está vazia, ou seja,
-- na primeira vez que o banco é criado. Serve para quem abre o sistema
-- já poder testar a listagem e a busca.
--
-- Os CPFs são inventados, mas têm dígitos verificadores válidos.
-- Para voltar a este estado inicial: docker compose down -v && docker compose up --build

INSERT INTO pessoas (nome, cpf, rg, nome_genitora) VALUES
    ('Ana Beatriz Souza',      '39053344705', '12.345.678-1', 'Márcia Souza'),
    ('Bruno Carvalho',         '28614673043', '23.456.789-2', 'Helena Carvalho'),
    ('Camila Rodrigues',       '73412056871', 'MG-14.785.236', 'Patrícia Rodrigues'),
    ('Diego Fernandes',        '15892637409', '34.567.890-3', 'Rosa Fernandes'),
    ('Eduarda Lima',           '60284791520', '45.678.901-4', 'Cláudia Lima'),
    ('Felipe Araújo',          '47139502897', '5.123.456', 'Sandra Araújo'),
    ('Gabriela Martins',       '82506314717', '56.789.012-5', 'Lúcia Martins'),
    ('João Pedro Oliveira',    '91357268491', '67.890.123-6', 'Fernanda Oliveira'),
    ('Juliana Costa',          '34781029604', '78.901.234-7', 'Ana Costa'),
    ('Lucas Pereira',          '56029483170', '89.012.345-8', 'Mônica Pereira'),
    ('Mariana Alves',          '21869745337', '90.123.456-9', 'Joana Alves'),
    ('Rafael dos Santos',      '69453170216', '11.222.333-0', 'Teresa dos Santos');
