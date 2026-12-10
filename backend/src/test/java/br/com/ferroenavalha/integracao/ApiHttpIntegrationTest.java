package br.com.ferroenavalha.integracao;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.LocalDate;
import java.util.List;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class ApiHttpIntegrationTest {

    @Autowired
    private TestRestTemplate http;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void frontEndERecursosSaoServidosPeloMesmoServidorDaApi() {
        ResponseEntity<String> pagina = http.getForEntity("/", String.class);
        ResponseEntity<String> script = http.getForEntity("/script.js", String.class);
        ResponseEntity<String> estilo = http.getForEntity("/style.css", String.class);

        assertEquals(HttpStatus.OK, pagina.getStatusCode());
        assertEquals(HttpStatus.OK, script.getStatusCode());
        assertEquals(HttpStatus.OK, estilo.getStatusCode());
        assertNotNull(pagina.getBody());
        assertNotNull(script.getBody());
        assertNotNull(estilo.getBody());
        assertTrue(pagina.getBody().contains("Ferro &amp; Navalha"));
        assertTrue(script.getBody().contains("modoApi: 'http'"));
    }

    @Test
    void clientePodeSerCriadoAtualizadoListadosEExcluido() throws Exception {
        ResponseEntity<JsonNode> criado = enviar(HttpMethod.POST, "/api/clientes",
                """
                {
                  "nome":"Lucas Andrade", "telefone":"(85) 99888-9999",
                  "email":"lucas@exemplo.com", "observacoes":"Cliente teste"
                }
                """);
        assertEquals(HttpStatus.CREATED, criado.getStatusCode());
        String id = criado.getBody().get("id").asText();

        ResponseEntity<JsonNode> atualizado = enviar(HttpMethod.PUT, "/api/clientes/" + id,
                """
                {
                  "nome":"Lucas A. Andrade", "telefone":"(85) 99888-9999",
                  "email":"lucas@exemplo.com", "observacoes":"Atualizado"
                }
                """);
        assertEquals(HttpStatus.OK, atualizado.getStatusCode());
        assertEquals("Lucas A. Andrade", atualizado.getBody().get("nome").asText());
        assertEquals(HttpStatus.OK, http.getForEntity("/api/clientes?busca=Lucas", String.class).getStatusCode());

        assertEquals(HttpStatus.NO_CONTENT, http.exchange("/api/clientes/" + id, HttpMethod.DELETE, null,
                String.class).getStatusCode());
    }

    @Test
    void catalogosPermitemCriacaoConsultaEAtualizacao() throws Exception {
        ResponseEntity<JsonNode> servico = enviar(HttpMethod.POST, "/api/servicos",
                """
                {"nome":"Corte de teste","categoria":"Corte","precoCentavos":3500,"duracaoMinutos":30}
                """);
        assertEquals(HttpStatus.CREATED, servico.getStatusCode());
        assertEquals("Corte", servico.getBody().get("categoria").asText());
        String servicoId = servico.getBody().get("id").asText();
        assertEquals(HttpStatus.OK,
                http.getForEntity("/api/servicos?ativo=true&busca=Corte", String.class).getStatusCode());
        ResponseEntity<JsonNode> servicoAtualizado = enviar(HttpMethod.PUT, "/api/servicos/" + servicoId,
                """
                {"nome":"Corte de teste","categoria":"Corte","precoCentavos":3700,"duracaoMinutos":35,"ativo":false}
                """);
        assertEquals(false, servicoAtualizado.getBody().get("ativo").asBoolean());

        ResponseEntity<JsonNode> adicional = enviar(HttpMethod.POST, "/api/adicionais",
                """
                {"nome":"Óleo de barba teste","precoCentavos":1200,"duracaoMinutos":5}
                """);
        assertEquals(HttpStatus.CREATED, adicional.getStatusCode());
        String adicionalId = adicional.getBody().get("id").asText();
        assertEquals(HttpStatus.OK, http.getForEntity("/api/adicionais?ativo=true", String.class).getStatusCode());
        assertEquals(HttpStatus.OK, enviar(HttpMethod.PUT, "/api/adicionais/" + adicionalId,
                """
                {"nome":"Óleo de barba teste","precoCentavos":1300,"duracaoMinutos":5,"ativo":false}
                """).getStatusCode());

        ResponseEntity<JsonNode> profissional = enviar(HttpMethod.POST, "/api/profissionais",
                """
                {"nome":"Rafael Lima","especialidade":"Corte","categoria":"SENIOR","disponibilidade":"Seg a Sáb"}
                """);
        assertEquals(HttpStatus.CREATED, profissional.getStatusCode());
        String profissionalId = profissional.getBody().get("id").asText();
        assertEquals(HttpStatus.OK, http.getForEntity("/api/profissionais?ativo=true", String.class).getStatusCode());
        assertEquals(HttpStatus.OK, enviar(HttpMethod.PUT, "/api/profissionais/" + profissionalId,
                """
                {
                  "nome":"Rafael Lima", "especialidade":"Corte", "categoria":"SENIOR",
                  "disponibilidade":"Seg a Sáb", "ativo":false
                }
                """).getStatusCode());
        assertEquals(HttpStatus.NO_CONTENT, http.exchange("/api/profissionais/" + profissionalId,
                HttpMethod.DELETE, null, String.class).getStatusCode());
    }

    @Test
    void agendamentoPagamentoEResumoFinanceiroSeguemContrato() throws Exception {
        JsonNode cliente = enviar(HttpMethod.POST, "/api/clientes",
                """
                {"nome":"Cliente do agendamento","telefone":"","email":"","observacoes":""}
                """)
                .getBody();
        JsonNode servico = enviar(HttpMethod.POST, "/api/servicos",
                """
                {"nome":"Serviço integrado","categoria":"Combo","precoCentavos":5000,"duracaoMinutos":30}
                """).getBody();
        LocalDate data = LocalDate.now().plusDays(10);
        String corpoAgendamento = """
                {"clienteId":"%s","clienteNome":"Lucas Andrade","telefone":"","servicoId":"%s",
                "categoriaProfissional":"SENIOR","profissionalId":null,"adicionaisIds":[],"quantidade":1,
                "prioridade":0,"modalidade":"BARBEARIA","data":"%s","horario":"10:00","observacoes":""}
                """.formatted(cliente.get("id").asText(), servico.get("id").asText(), data);

        ResponseEntity<JsonNode> criado = enviar(HttpMethod.POST, "/api/agendamentos", corpoAgendamento);
        assertEquals(HttpStatus.CREATED, criado.getStatusCode());
        JsonNode agendamento = criado.getBody();
        String id = agendamento.get("id").asText();
        assertEquals(6000, agendamento.get("valorCentavos").asLong());
        assertEquals(HttpStatus.OK, http.getForEntity("/api/agendamentos/" + id, String.class).getStatusCode());
        assertEquals(HttpStatus.OK, http.getForEntity("/api/agendamentos?data=" + data, String.class).getStatusCode());

        ResponseEntity<JsonNode> sobreposicao = enviar(HttpMethod.POST, "/api/agendamentos", corpoAgendamento);
        assertEquals(HttpStatus.CONFLICT, sobreposicao.getStatusCode());
        assertEquals("CONFLITO_HORARIO", sobreposicao.getBody().get("codigo").asText());
        ResponseEntity<JsonNode> foraExpediente = enviar(HttpMethod.POST, "/api/agendamentos",
                corpoAgendamento.replace("10:00", "20:45"));
        assertEquals(HttpStatus.CONFLICT, foraExpediente.getStatusCode());
        assertEquals("FORA_EXPEDIENTE", foraExpediente.getBody().get("codigo").asText());

        String corpoAtualizado = corpoAgendamento.replace("Lucas Andrade", "Lucas Andrade Atualizado")
                .replace("10:00", "11:00");
        assertEquals(HttpStatus.OK, enviar(HttpMethod.PUT, "/api/agendamentos/" + id, corpoAtualizado).getStatusCode());
        assertEquals(HttpStatus.OK, enviar(HttpMethod.PATCH, "/api/agendamentos/" + id + "/status",
                "{\"status\":\"ATENDIDO\"}").getStatusCode());

        ResponseEntity<JsonNode> pagamento = enviar(HttpMethod.POST, "/api/pagamentos",
                "{\"agendamentoId\":\"%s\",\"formaPagamento\":\"PIX\"}".formatted(id));
        assertEquals(HttpStatus.CREATED, pagamento.getStatusCode());
        assertEquals(6000, pagamento.getBody().get("valorCentavos").asLong());
        ResponseEntity<JsonNode> cancelamentoPago = enviar(HttpMethod.PATCH, "/api/agendamentos/" + id + "/status",
                "{\"status\":\"CANCELADO\"}");
        assertEquals(HttpStatus.CONFLICT, cancelamentoPago.getStatusCode());
        assertEquals("INTEGRIDADE", cancelamentoPago.getBody().get("codigo").asText());
        assertEquals(HttpStatus.CONFLICT, enviar(HttpMethod.PUT, "/api/agendamentos/" + id, corpoAtualizado)
                .getStatusCode());
        assertEquals(HttpStatus.CONFLICT, http.exchange("/api/agendamentos/" + id, HttpMethod.DELETE,
                null, String.class).getStatusCode());
        assertEquals(HttpStatus.CONFLICT, http.exchange("/api/clientes/" + cliente.get("id").asText(),
                HttpMethod.DELETE, null, String.class).getStatusCode());
        assertEquals(HttpStatus.CONFLICT, enviar(HttpMethod.POST, "/api/pagamentos",
                "{\"agendamentoId\":\"%s\",\"formaPagamento\":\"PIX\"}".formatted(id)).getStatusCode());
        assertEquals(HttpStatus.OK,
                http.getForEntity("/api/pagamentos?formaPagamento=PIX", String.class).getStatusCode());
        String caminhoResumo = "/api/financeiro/resumo?dataInicio=" + data + "&dataFim=" + data;
        ResponseEntity<JsonNode> resumo = http.getForEntity(caminhoResumo, JsonNode.class);
        assertEquals(HttpStatus.OK, resumo.getStatusCode());
        assertEquals(6000, resumo.getBody().get("recebidoCentavos").asLong());
        assertEquals(1, resumo.getBody().get("quantidadePagamentos").asInt());

        assertEquals(HttpStatus.NO_CONTENT, http.exchange("/api/pagamentos/" + pagamento.getBody().get("id").asText(),
                HttpMethod.DELETE, null, String.class).getStatusCode());
        assertEquals(HttpStatus.NO_CONTENT, http.exchange("/api/agendamentos/" + id, HttpMethod.DELETE,
                null, String.class).getStatusCode());
    }

    @Test
    void requestInvalidaEJsonComCampoDesconhecidoRetornamErroDeValidacao() throws Exception {
        ResponseEntity<JsonNode> semNome = enviar(HttpMethod.POST, "/api/clientes",
                "{\"nome\":\"\",\"telefone\":\"\",\"email\":\"\",\"observacoes\":\"\"}");
        assertEquals(HttpStatus.BAD_REQUEST, semNome.getStatusCode());
        assertEquals("VALIDACAO", semNome.getBody().get("codigo").asText());

        ResponseEntity<JsonNode> campoDesconhecido = enviar(HttpMethod.POST, "/api/clientes",
                "{\"nome\":\"Teste\",\"campoExtra\":true}");
        assertEquals(HttpStatus.BAD_REQUEST, campoDesconhecido.getStatusCode());
        assertNotNull(campoDesconhecido.getBody().get("detalhes"));
    }

    @Test
    void duasRequisicoesConcorrentesNaoReservamMesmoHorario() throws Exception {
        JsonNode servico = enviar(HttpMethod.POST, "/api/servicos",
                """
                {"nome":"Serviço concorrente","categoria":"Corte","precoCentavos":3000,"duracaoMinutos":30}
                """).getBody();
        String corpo = """
                {"clienteId":null,"clienteNome":"Cliente simultâneo","telefone":"","servicoId":"%s",
                "categoriaProfissional":"JUNIOR","profissionalId":null,"adicionaisIds":[],"quantidade":1,
                "prioridade":0,"modalidade":"BARBEARIA","data":"%s","horario":"13:00","observacoes":""}
                """.formatted(servico.get("id").asText(), LocalDate.now().plusDays(20));
        CountDownLatch inicio = new CountDownLatch(1);
        ExecutorService executor = Executors.newFixedThreadPool(2);
        Future<HttpStatusCode> primeira = executor.submit(() -> criarQuandoLiberar(inicio, corpo));
        Future<HttpStatusCode> segunda = executor.submit(() -> criarQuandoLiberar(inicio, corpo));
        inicio.countDown();

        HttpStatusCode statusPrimeiro = primeira.get();
        HttpStatusCode statusSegundo = segunda.get();
        executor.shutdownNow();

        long criados = List.of(statusPrimeiro, statusSegundo).stream()
                .filter(status -> status.value() == 201).count();
        long conflitos = List.of(statusPrimeiro, statusSegundo).stream()
                .filter(status -> status.value() == 409).count();
        assertEquals(1, criados);
        assertEquals(1, conflitos);
    }

    private HttpStatusCode criarQuandoLiberar(CountDownLatch inicio, String corpo) throws InterruptedException {
        inicio.await();
        HttpHeaders cabecalhos = new HttpHeaders();
        cabecalhos.setContentType(MediaType.APPLICATION_JSON);
        return http.postForEntity("/api/agendamentos", new HttpEntity<>(corpo, cabecalhos), String.class)
                .getStatusCode();
    }

    private ResponseEntity<JsonNode> enviar(HttpMethod metodo, String caminho, String corpo) throws Exception {
        HttpHeaders cabecalhos = new HttpHeaders();
        cabecalhos.setContentType(MediaType.APPLICATION_JSON);
        ResponseEntity<String> resposta = http.exchange(caminho, metodo, new HttpEntity<>(corpo, cabecalhos),
                String.class);
        JsonNode json = resposta.getBody() == null || resposta.getBody().isBlank()
                ? null
                : objectMapper.readTree(resposta.getBody());
        return ResponseEntity.status(resposta.getStatusCode()).headers(resposta.getHeaders()).body(json);
    }
}
