package com.tutoria.worker.config;

import org.springframework.amqp.core.*;
import org.springframework.amqp.support.converter.DefaultJackson2JavaTypeMapper;
import org.springframework.amqp.support.converter.Jackson2JavaTypeMapper;
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Mesma topologia do Gateway, com argumentos IDÊNTICOS (declaração repetida e igual é aceita
 * pelo RabbitMQ; argumentos diferentes causam PRECONDITION_FAILED). Assim o Worker pode subir
 * antes do Gateway sem erro.
 */
@Configuration
public class RabbitConfig {

    public static final String PERGUNTAS_EXCHANGE = "perguntas.exchange";
    public static final String PERGUNTAS_QUEUE = "perguntas.queue";
    public static final String PERGUNTAS_KEY = "pergunta";

    public static final String PERGUNTAS_DLX = "perguntas.dlx";
    public static final String PERGUNTAS_DLQ = "perguntas.dlq";
    public static final String PERGUNTAS_DLQ_KEY = "pergunta.dead";

    public static final String RESPOSTAS_EXCHANGE = "respostas.exchange";
    public static final String RESPOSTAS_QUEUE = "respostas.queue";
    public static final String RESPOSTAS_BINDING_KEY = "resposta.*";
    public static final String RESPOSTAS_KEY_PREFIX = "resposta.";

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

    /** INFERRED: usa o tipo do parâmetro do @RabbitListener, ignorando o header __TypeId__ do Gateway. */
    @Bean
    MessageConverter jsonMessageConverter() {
        Jackson2JsonMessageConverter converter = new Jackson2JsonMessageConverter();
        DefaultJackson2JavaTypeMapper typeMapper = new DefaultJackson2JavaTypeMapper();
        typeMapper.setTypePrecedence(Jackson2JavaTypeMapper.TypePrecedence.INFERRED);
        converter.setJavaTypeMapper(typeMapper);
        return converter;
    }
}
