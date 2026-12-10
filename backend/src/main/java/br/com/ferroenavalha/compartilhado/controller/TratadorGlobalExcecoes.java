package br.com.ferroenavalha.compartilhado.controller;

import br.com.ferroenavalha.compartilhado.domain.CodigoErro;
import br.com.ferroenavalha.compartilhado.domain.ExcecaoDominio;
import br.com.ferroenavalha.compartilhado.dto.ErroDetalheResponse;
import br.com.ferroenavalha.compartilhado.dto.ErroResponse;
import com.fasterxml.jackson.databind.JsonMappingException;
import com.fasterxml.jackson.databind.exc.InvalidFormatException;
import com.fasterxml.jackson.databind.exc.UnrecognizedPropertyException;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.servlet.resource.NoResourceFoundException;

@RestControllerAdvice
public class TratadorGlobalExcecoes {

    private static final Logger LOGGER = LoggerFactory.getLogger(TratadorGlobalExcecoes.class);

    @ExceptionHandler(ExcecaoDominio.class)
    public ResponseEntity<ErroResponse> tratarExcecaoDominio(ExcecaoDominio ex) {
        List<ErroDetalheResponse> detalhes = ex.detalhes().stream()
                .map(ErroDetalheResponse::de)
                .toList();
        ErroResponse corpo = new ErroResponse(ex.codigo().name(), ex.getMessage(), detalhes);
        return ResponseEntity.status(ex.statusHttp()).body(corpo);
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErroResponse> tratarValidacaoBean(MethodArgumentNotValidException ex) {
        List<ErroDetalheResponse> detalhes = ex.getBindingResult().getFieldErrors().stream()
                .map(erro -> new ErroDetalheResponse(erro.getField(), erro.getDefaultMessage()))
                .toList();
        String mensagemPrincipal = detalhes.isEmpty()
                ? "Dados de entrada inválidos."
                : detalhes.getFirst().mensagem();
        ErroResponse corpo = new ErroResponse(CodigoErro.VALIDACAO.name(), mensagemPrincipal, detalhes);
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(corpo);
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<ErroResponse> tratarJsonInvalido(HttpMessageNotReadableException ex) {
        Throwable causa = ex.getCause();
        if (causa instanceof UnrecognizedPropertyException unrecognized) {
            String campo = unrecognized.getPropertyName();
            String msg = "Campo não permitido na requisição: " + campo + ".";
            return ResponseEntity.badRequest().body(new ErroResponse(
                    CodigoErro.VALIDACAO.name(),
                    msg,
                    List.of(new ErroDetalheResponse(campo, msg))
            ));
        }
        if (causa instanceof InvalidFormatException invalidFormat) {
            String campo = extrairNomeCampo(invalidFormat);
            String msg = campo != null
                    ? "Valor inválido para o campo '" + campo + "'."
                    : "Formato de valor inválido no corpo da requisição.";
            return ResponseEntity.badRequest().body(new ErroResponse(
                    CodigoErro.VALIDACAO.name(),
                    msg,
                    List.of(new ErroDetalheResponse(campo, msg))
            ));
        }
        ErroResponse corpo = new ErroResponse(
                CodigoErro.VALIDACAO.name(),
                "Corpo da requisição JSON ausente ou malformado.",
                List.of()
        );
        return ResponseEntity.badRequest().body(corpo);
    }

    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<ErroResponse> tratarParametroInvalido(MethodArgumentTypeMismatchException ex) {
        String campo = ex.getName();
        String mensagem = "Parâmetro inválido: " + campo + ".";
        ErroResponse corpo = new ErroResponse(
                CodigoErro.VALIDACAO.name(),
                mensagem,
                List.of(new ErroDetalheResponse(campo, mensagem))
        );
        return ResponseEntity.badRequest().body(corpo);
    }

    @ExceptionHandler(MissingServletRequestParameterException.class)
    public ResponseEntity<ErroResponse> tratarParametroAusente(MissingServletRequestParameterException ex) {
        String campo = ex.getParameterName();
        String mensagem = "Parâmetro obrigatório ausente: " + campo + ".";
        ErroResponse corpo = new ErroResponse(
                CodigoErro.VALIDACAO.name(),
                mensagem,
                List.of(new ErroDetalheResponse(campo, mensagem))
        );
        return ResponseEntity.badRequest().body(corpo);
    }

    @ExceptionHandler(NoResourceFoundException.class)
    public ResponseEntity<ErroResponse> tratarRecursoInexistente(NoResourceFoundException ex) {
        ErroResponse corpo = new ErroResponse(CodigoErro.NAO_ENCONTRADO.name(), "Recurso não encontrado.", List.of());
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(corpo);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErroResponse> tratarErroInesperado(Exception ex) {
        LOGGER.error("Erro interno inesperado ao processar requisição", ex);
        ErroResponse corpo = new ErroResponse(
                CodigoErro.ERRO_INTERNO.name(),
                "Erro interno ao processar a solicitação.",
                List.of()
        );
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(corpo);
    }

    private static String extrairNomeCampo(JsonMappingException ex) {
        List<JsonMappingException.Reference> caminho = ex.getPath();
        if (caminho == null || caminho.isEmpty()) {
            return null;
        }
        return caminho.getLast().getFieldName();
    }
}
