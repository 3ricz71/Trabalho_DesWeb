package com.tutoria.gateway.config;

import org.springframework.amqp.core.*;
import org.springframework.amqp.support.converter.DefaultJackson2JavaTypeMapper;
import org.springframework.amqp.support.converter.Jackson2JavaTypeMapper;
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Topologia (tudo durável).
 *
 * ATENÇÃO: o Worker precisa declarar perguntas.queue com EXATAMENTE os mesmos argumentos
 * (x-dead-letter-*), senão o RabbitMQ recusa com PRECONDITION_FAILED.
 */
@Configuration
public class RabbitConfig {

    // Perguntas: Gateway -> Worker
    public static final String PERGUNTAS_EXCHANGE = "perguntas.exchange";
    public static final String PERGUNTAS_QUEUE = "perguntas.queue";
    public static final String PERGUNTAS_KEY = "pergunta";

    // Dead-letter: perguntas que o Worker rejeitou após esgotar as tentativas
    public static final String PERGUNTAS_DLX = "perguntas.dlx";
    public static final String PERGUNTAS_DLQ = "perguntas.dlq";
    public static final String PERGUNTAS_DLQ_KEY = "pergunta.dead";

    // Respostas: Worker -> Gateway. O Worker publica com a routing key "resposta.<userId>".
    public static final String RESPOSTAS_EXCHANGE = "respostas.exchange";
    public static final String RESPOSTAS_QUEUE = "respostas.queue";
    public static final String RESPOSTAS_BINDING_KEY = "resposta.*";

    // ---- perguntas ----
    @Bean
    DirectExchange perguntasExchange() {
        return ExchangeBuilder.directExchange(PERGUNTAS_EXCHANGE).durable(true).build();
    }

    @Bean
    Queue perguntasQueue() {
        return QueueBuilder.durable(PERGUNTAS_QUEUE)
                .withArgument("x-dead-letter-exchange", PERGUNTAS_DLX)
                .withArgument("x-dead-letter-routing-key", PERGUNTAS_DLQ_KEY)
                .build();
    }

    @Bean
    Binding perguntasBinding() {
        return BindingBuilder.bind(perguntasQueue()).to(perguntasExchange()).with(PERGUNTAS_KEY);
    }

    // ---- dead-letter ----
    @Bean
    DirectExchange perguntasDlx() {
        return ExchangeBuilder.directExchange(PERGUNTAS_DLX).durable(true).build();
    }

    @Bean
    Queue perguntasDlq() {
        return QueueBuilder.durable(PERGUNTAS_DLQ).build();
    }

    @Bean
    Binding perguntasDlqBinding() {
        return BindingBuilder.bind(perguntasDlq()).to(perguntasDlx()).with(PERGUNTAS_DLQ_KEY);
    }

    // ---- respostas ----
    @Bean
    TopicExchange respostasExchange() {
        return ExchangeBuilder.topicExchange(RESPOSTAS_EXCHANGE).durable(true).build();
    }

    @Bean
    Queue respostasQueue() {
        return QueueBuilder.durable(RESPOSTAS_QUEUE).build();
    }

    @Bean
    Binding respostasBinding() {
        return BindingBuilder.bind(respostasQueue()).to(respostasExchange()).with(RESPOSTAS_BINDING_KEY);
    }

    // ---- Jackson ----
    /**
     * O conversor padrão grava o nome completo da classe no header __TypeId__ e o consumidor
     * tenta instanciar essa classe. Como Gateway e Worker têm pacotes diferentes, isso quebra.
     * Com INFERRED, o consumidor ignora o header e usa o tipo do parâmetro do @RabbitListener.
     * O Spring Boot aplica este bean automaticamente ao RabbitTemplate e aos listeners.
     */
    @Bean
    MessageConverter jsonMessageConverter() {
        Jackson2JsonMessageConverter converter = new Jackson2JsonMessageConverter();
        DefaultJackson2JavaTypeMapper typeMapper = new DefaultJackson2JavaTypeMapper();
        typeMapper.setTypePrecedence(Jackson2JavaTypeMapper.TypePrecedence.INFERRED);
        converter.setJavaTypeMapper(typeMapper);
        return converter;
    }
}
