package br.com.ferroenavalha.compartilhado.domain;

import java.text.Normalizer;
import java.util.Locale;
import java.util.regex.Pattern;

public final class TextoNormalizado {

    private static final Pattern ACENTOS = Pattern.compile("\\p{M}");

    private TextoNormalizado() {
    }

    public static String normalizarParaBusca(String texto) {
        if (texto == null || texto.isBlank()) {
            return "";
        }
        String decomposto = Normalizer.normalize(texto.trim(), Normalizer.Form.NFD);
        return ACENTOS.matcher(decomposto).replaceAll("").toLowerCase(Locale.ROOT);
    }

    public static String limparOpcional(String texto) {
        return texto == null ? "" : texto.trim();
    }
}
