package br.com.ferroenavalha.profissional.domain;

import br.com.ferroenavalha.compartilhado.domain.Dinheiro;

public enum CategoriaProfissional {
    JUNIOR("Júnior", 0L),
    SENIOR("Sênior", 1000L),
    MASTER("Master", 2500L);

    private final String rotulo;
    private final long adicionalCentavos;

    CategoriaProfissional(String rotulo, long adicionalCentavos) {
        this.rotulo = rotulo;
        this.adicionalCentavos = adicionalCentavos;
    }

    public String rotulo() {
        return rotulo;
    }

    public Dinheiro adicional() {
        return Dinheiro.deCentavos(adicionalCentavos);
    }
}
