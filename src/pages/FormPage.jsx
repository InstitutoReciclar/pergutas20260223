import { useState } from "react"
import { ref, set, update } from "firebase/database"
import { db } from "../../firebase"
import { useTokenValidation } from "../../hooks/useTokenValidation"

export default function FormPage() {
  const params = new URLSearchParams(window.location.search)
  const token = params.get("token")
  const status = useTokenValidation(token)

  const escala = [
    "1 – Discordo totalmente",
    "2 – Discordo parcialmente",
    "3 – Neutro / Não tenho opinião formada",
    "4 – Concordo parcialmente",
    "5 – Concordo totalmente",
  ]

  const blocos = [
    {
      titulo: "Bloco 1 – Estrutura, Organização e Dinâmica das Reuniões",
      perguntas: [
        "O calendário anual de reuniões é definido com antecedência e seguido adequadamente.",
        "A pauta das reuniões é relevante, clara e bem organizada.",
        "Os materiais de suporte são enviados com antecedência e em tempo hábil para análise.",
        "A qualidade da informação recebida permite entendimento e decisões fundamentadas.",
        "As reuniões têm duração adequada para os temas discutidos.",
        "O tempo é bem gerido durante as reuniões, evitando dispersões.",
        "O ambiente das reuniões estimula o diálogo aberto e construtivo entre os membros.",
        "Há espaço para a expressão de opiniões divergentes.",
      ],
    },
    {
      titulo: "Bloco 2 – Desempenho e Eficiência do Conselho",
      perguntas: [
        "O Conselho cumpre adequadamente suas responsabilidades legais e fiduciárias.",
        "O Conselho acompanha adequadamente o desempenho/resultados do Instituto em seus diferentes aspectos.",
        "O Conselho contribui de forma efetiva para a definição da estratégia da organização.",
        "O acompanhamento dos aspectos estratégicos e sua evolução é sistemático e eficaz.",
        "O Conselho supervisiona adequadamente os principais riscos enfrentados.",
        "Há uma boa articulação entre o Conselho e a alta administração.",
        "O Conselho atua de forma independente, sem sofrer influências indevidas.",
      ],
    },
    {
      titulo: "Bloco 3 – Autoavaliação Individual dos Conselheiros",
      perguntas: [
        "Participo ativamente das reuniões, estando presente e preparado.",
        "Contribuo com ideias e opiniões de forma estruturada e relevante.",
        "Tenho disponibilidade para apoiar a gestão em temas específicos.",
        "Atualizo-me continuamente sobre os temas importantes para a organização.",
        "Tenho clareza sobre minhas responsabilidades como conselheiro.",
        "Busco agir com independência, ética e compromisso institucional.",
        "Cumpro os prazos e compromissos assumidos no âmbito do Conselho.",
      ],
    },
    {
      titulo: "Bloco 4 – Composição e Funcionamento do Conselho",
      perguntas: [
        "A composição do Conselho é adequada quanto à diversidade de perfis e competências.",
        "Os membros do Conselho possuem conhecimento suficiente sobre a atuação do Instituto.",
        "A presidência do Conselho exerce papel de liderança efetiva e equilibrada.",
        "A atuação dos comitês de assessoramento é eficiente e relevante.",
        "As decisões são tomadas com base no interesse da organização e seus stakeholders.",
        "O Conselho estimula a cultura de inovação e melhoria contínua.",
      ],
    },
  ]

  const [paginaAtual, setPaginaAtual] = useState(0)
  const totalPaginas = blocos.length
  const [formData, setFormData] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    const todasPerguntas = blocos.flatMap((b) => b.perguntas)

    for (let i = 0; i < todasPerguntas.length; i++) {
      if (!formData[`pergunta_${i + 1}`]) {
        alert("Responda todas as perguntas obrigatórias antes de enviar.")
        return
      }
    }

    setIsSubmitting(true)

    try {
      let contadorGlobal = 1
      const estruturaParaSalvar = {}

      blocos.forEach((bloco, indexBloco) => {
        const perguntasDoBloco = {}

        bloco.perguntas.forEach((perguntaTexto) => {
          perguntasDoBloco[`pergunta_${contadorGlobal}`] = {
            texto: perguntaTexto,
            resposta: formData[`pergunta_${contadorGlobal}`] || null,
          }
          contadorGlobal++
        })

        estruturaParaSalvar[`bloco_${indexBloco + 1}`] = {
          titulo: bloco.titulo,
          perguntas: perguntasDoBloco,
          comentario: {
            pergunta: "Comentário opcional:",
            resposta:
              formData[`comentario_bloco_${indexBloco}`] || "",
          },
        }
      })

      await set(ref(db, `responses/${token}`), {
        token,
        dataEnvio: new Date().toISOString(),
        blocos: estruturaParaSalvar,
        comentariosFinais: {
          pergunta_eficiencia:
            "Você tem sugestão para melhorar a eficiência do conselho:",
          resposta_eficiencia:
            formData["comentario_final_eficiencia"] || "",
          pergunta_estrategico:
            "Você tem sugestão para ampliar o papel estratégico do conselho no instituto:",
          resposta_estrategico:
            formData["comentario_final_estrategico"] || "",
        },
      })

      await update(ref(db, `tokens/${token}`), {
        used: true,
        completedAt: new Date().toISOString(),
      })

      setSubmitted(true)
    } catch (err) {
      console.error(err)
      alert("Erro ao enviar o formulário!")
    } finally {
      setIsSubmitting(false)
    }
  }

  if (submitted)
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-slate-100 to-slate-50">
        <div className="bg-white p-12 rounded-xl shadow-xl max-w-md text-center border border-slate-200">
          <h1 className="text-2xl font-bold text-slate-900 mb-3">
            Respostas Enviadas com Sucesso
          </h1>
          <p className="text-slate-600">
            Obrigado por sua participação e contribuição valiosa.
          </p>
        </div>
      </div>
    )

  const blocoAtual = blocos[paginaAtual]

  let contadorPerguntas =
    blocos.slice(0, paginaAtual).reduce((acc, b) => acc + b.perguntas.length, 0)

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-gradient-to-br from-slate-50 via-slate-100 to-slate-50">

      {/* Barra de progresso */}
      <div className="w-full max-w-2xl mb-8">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-slate-700">
            Progresso do Formulário
          </h3>
          <span className="text-sm font-medium">
            {paginaAtual + 1} de {totalPaginas}
          </span>
        </div>
        <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-800 transition-all duration-300"
            style={{
              width: `${((paginaAtual + 1) / totalPaginas) * 100}%`,
            }}
          />
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="w-full max-w-2xl bg-white p-10 rounded-xl shadow-lg border border-slate-200 space-y-8"
      >
        <div className="border-b border-slate-200 pb-8">
          <h1 className="text-3xl font-bold text-center">
            Formulário de Avaliação Institucional
          </h1>
        </div>

        <h2 className="text-xl font-bold">
          {blocoAtual.titulo}
        </h2>

        {blocoAtual.perguntas.map((pergunta, index) => {
          const numero = contadorPerguntas + index + 1
          const nomeCampo = `pergunta_${numero}`

          return (
            <div key={nomeCampo} className="space-y-3">
              <label className="block font-semibold">
                {numero}. {pergunta}
              </label>

              {escala.map((opcao) => (
                <label key={opcao} className="flex items-center gap-3">
                  <input
                    type="radio"
                    name={nomeCampo}
                    value={opcao}
                    checked={formData[nomeCampo] === opcao}
                    onChange={handleChange}
                    required
                  />
                  <span>{opcao}</span>
                </label>
              ))}
            </div>
          )
        })}

        {/* Comentário do bloco */}
        <div className="space-y-3">
          <label className="block font-semibold">
            Comentário opcional:
          </label>
          <textarea
            name={`comentario_bloco_${paginaAtual}`}
            value={formData[`comentario_bloco_${paginaAtual}`] || ""}
            onChange={handleChange}
            rows={4}
            className="w-full px-4 py-3 rounded-lg border border-slate-300"
            placeholder="Digite seu comentário (opcional)..."
          />
        </div>

        {/* Perguntas finais */}
        {paginaAtual === totalPaginas - 1 && (
          <div className="space-y-6 pt-6 border-t">
            <h3 className="text-lg font-bold">
              Comentários Finais
            </h3>

            <div>
              <label className="block font-semibold">
                Você tem sugestão para melhorar a eficiência do conselho:
              </label>
              <textarea
                name="comentario_final_eficiencia"
                value={formData["comentario_final_eficiencia"] || ""}
                onChange={handleChange}
                rows={4}
                className="w-full px-4 py-3 rounded-lg border border-slate-300"
              />
            </div>

            <div>
              <label className="block font-semibold">
                Você tem sugestão para ampliar o papel estratégico do conselho no instituto:
              </label>
              <textarea
                name="comentario_final_estrategico"
                value={formData["comentario_final_estrategico"] || ""}
                onChange={handleChange}
                rows={4}
                className="w-full px-4 py-3 rounded-lg border border-slate-300"
              />
            </div>
          </div>
        )}

        <div className="flex justify-between pt-8 border-t">
          <button
            type="button"
            onClick={() => setPaginaAtual((p) => p - 1)}
            disabled={paginaAtual === 0}
            className="px-6 py-2.5 rounded-lg bg-slate-100"
          >
            Anterior
          </button>

          {paginaAtual === totalPaginas - 1 ? (
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-800 text-white rounded-lg"
            >
              {isSubmitting ? "Enviando..." : "Enviar"}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setPaginaAtual((p) => p + 1)}
              className="px-6 py-2.5 bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-800 text-white rounded-lg"
            >
              Próxima
            </button>
          )}
        </div>
      </form>
    </div>
  )
}